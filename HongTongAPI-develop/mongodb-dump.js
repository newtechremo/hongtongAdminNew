/* eslint-disable @typescript-eslint/no-var-requires */
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const BSON = require('bson');

console.log(`Dump MongoDB NODE_ENV: ${process.env.NODE_ENV}`);
dotenv.config({ path: `.${process.env.NODE_ENV}.env` });

const directoryPath = './backup';
const protocol = process.env.MONGODB_PROTOCOL;
const user = process.env.MONGODB_USERNAME;
const host = process.env.MONGODB_HOST;
const password = process.env.MONGODB_PASSWORD;
const dbName = process.env.MONGODB_DB_NAME;

const uri = `${protocol}${user}:${password}@${host}/?retryWrites=true&w=majority&appName=${dbName}`;
mongoose.connect(uri, {
  autoIndex: true,
  autoCreate: true,
  authSource: 'admin',
  dbName,
  connectTimeoutMS: 1000 * 10,
  socketTimeoutMS: 1000 * 10,
  minPoolSize: 10,
  maxPoolSize: 20,
});
try {
  fs.accessSync(path.join(process.cwd(), directoryPath), fs.constants.F_OK);
} catch (e) {
  fs.mkdirSync(path.join(process.cwd(), directoryPath), {
    recursive: true,
  });
}
const db = mongoose.connection;

db.once('open', async () => {
  console.log('MongoDB에 연결되었습니다.');

  // 특정 컬렉션 선택 (예: users)
  const collections = await db.db.listCollections().toArray();
  for (const collection of collections) {
    const collectionName = collection.name;
    const data = await db.db.collection(collectionName).find().toArray();

    const bsonData = BSON.serialize({ data });
    // JSON 파일로 저장
    fs.writeFileSync(
      path.join(directoryPath, `${collectionName}.bson`),
      bsonData,
    );
    console.log(`${collectionName} 덤프 완료!`);
  }

  console.log('모든 컬렉션 백업 완료!');
  mongoose.connection.close();
});
