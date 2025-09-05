import axios from 'axios';

const REPOSITORY_OWNER = process.env.REPOSITORY_OWNER;
const REPOSITORY = process.env.REPOSITORY;
const REPOSITORY_URL = `https://github.com/${REPOSITORY_OWNER}/${REPOSITORY}`;
const NOTION_TOKEN = process.env.NOTION_TOKEN;
const NOTION_AXIOS_CONFIG = {
  headers: {
    Authorization: `Bearer ${NOTION_TOKEN}`,
    'Content-Type': 'application/json',
    'Notion-Version': '2021-05-13',
  },
};
const getGithubIssues = async () => {
  const url = `https://api.github.com/repos/${REPOSITORY_OWNER}/${REPOSITORY}/issues`;
  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `token ${process.env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Failed to fetch GitHub issues:', error);
    throw error;
  }
};
const splitStringByLength = (str: string, length: number) => {
  const regexPattern = new RegExp('.{1,' + length + '}', 'g');
  return str.match(regexPattern);
};
const updateNotionDatabase = async (issues: any[]) => {
  const notionApiUrl = 'https://api.notion.com/v1/pages';
  for (const issue of issues) {
    const data = {
      parent: { database_id: process.env.NOTION_DATABASE_ID },
      properties: {
        ID: {
          title: [{ text: { content: `ISS-${issue.id}` } }],
        },
        Repository: {
          url: REPOSITORY_URL,
        },
        Name: {
          title: [
            {
              text: {
                content: issue.title,
              },
            },
          ],
        },
        Description: {
          rich_text: splitStringByLength(
            issue.body ? issue.body : '',
            2000,
          ).map((slicedString) => {
            return {
              text: {
                content: slicedString,
              },
            };
          }),
        },
        GithubIssueNumber: {
          number: issue.id,
        },
        State: {
          rich_text: [
            {
              text: {
                content: issue.state,
              },
            },
          ],
        },
        // Add other properties as per your Notion database schema
      },
    };

    try {
      await axios.post(notionApiUrl, data, NOTION_AXIOS_CONFIG);
    } catch (error) {
      console.error('Failed to update Notion database:', error);
      throw error;
    }
  }
};
const updateNotionPageProperties = async (pageId: string, properties: any) => {
  const updateUrl = `https://api.notion.com/v1/pages/${pageId}`;

  try {
    await axios.patch(updateUrl, { properties }, NOTION_AXIOS_CONFIG);
    console.log('Page updated successfully');
  } catch (error) {
    console.error('Failed to update the page:', error);
  }
};
const getNotionDatabaseItems = async () => {
  const databaseId = process.env.NOTION_DATABASE_ID;
  const notionApiUrl = `https://api.notion.com/v1/databases/${databaseId}/query`;

  try {
    const response = await axios.post(notionApiUrl, {}, NOTION_AXIOS_CONFIG);
    return response.data.results;
  } catch (error) {
    console.error('Failed to fetch items from Notion database:', error);
    throw error;
  }
};
const filterForAddIssue = (issues: any[], notionItems: any[]) => {
  return issues.filter(
    (issue) =>
      !notionItems.find(
        (item) =>
          item.properties.GithubIssueNumber.number.toString() ===
            issue.id.toString() &&
          item.properties.Repository.url.toString() ===
            REPOSITORY_URL.toString(),
      ),
  );
};
const filterForUpdateIssue = (issues: any[], notionItems: any[]) => {
  return issues.filter((issue) =>
    notionItems.find(
      (item) =>
        item.properties.GithubIssueNumber.number.toString() ===
          issue.id.toString() &&
        item.properties.Repository.url.toString() === REPOSITORY_URL.toString(),
    ),
  );
};
const main = async () => {
  try {
    const [issues, notionItems] = await Promise.all([
      getGithubIssues(),
      getNotionDatabaseItems(),
    ]);
    if (notionItems.length) {
      console.log(notionItems[0]);
      console.log(
        notionItems[0].properties.Repository.url.toString() ===
          REPOSITORY_URL.toString(),
      );
    }
    const addIssues = filterForAddIssue(issues, notionItems);
    const updateIssues = filterForUpdateIssue(issues, notionItems);
    if (updateIssues.length && notionItems.length) {
      console.log(updateIssues[0]);
      console.log(notionItems[0]);
    }
    await updateNotionDatabase(addIssues);
  } catch (error) {
    console.error('An error occurred:', error);
  }
};

main();
