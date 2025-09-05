/* eslint-disable @typescript-eslint/no-var-requires */
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const BSON = require('bson');
const { isArray } = require('class-validator');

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
  throw e;
}
const db = mongoose.connection;

db.once('open', async () => {
  console.log('MongoDB에 연결되었습니다.');

  const files = fs.readdirSync('./backup/');
  for (const file of files) {
    if (file.endsWith('.bson')) {
      const collectionName = file.replace('.bson', '');
      const bsonData = fs.readFileSync(`./backup/${file}`);

      const { data } = BSON.deserialize(bsonData);
      if (!isArray(data)) throw new Error('invalid data');
      if (data.length === 0) continue;
      // 기존 데이터 삭제 후 삽입
      await db.db.collection(collectionName).deleteMany({});
      await db.db.collection(collectionName).insertMany(data);
      console.log(`${collectionName} 복원 완료!`);
    }
  }

  console.log('모든 데이터 복원 완료!');
  mongoose.connection.close();
});
