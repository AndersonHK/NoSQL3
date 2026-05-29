import fs from "node:fs";
import path from "node:path";
import mongodb from "mongodb";
import { EJSON } from "bson";


const { MongoClient } = mongodb;

/*
 * Requires the MongoDB Node.js Driver
 * https://mongodb.github.io/node-mongodb-native
 */


const client = await MongoClient.connect(
  'mongodb://localhost:27017/'
);
const db = client.db('sample_mflix');
const movies = db.collection('movies');
const comments = db.collection('comments');

function writeJsonFile(results, fileName) {
  const dataDir = "data";

  fs.mkdirSync(dataDir, { recursive: true });

  const filePath = path.join(dataDir, fileName + ".json");

  fs.writeFileSync(
    filePath,
    EJSON.stringify(results, null, 2),
    "utf8"
  );
}

/*
Find all movies that are comedies that have a tomatoes rating before 4.1
*/
var good_commedies = await movies.find(
  {
  genres: 'Comedy',
  'tomatoes.viewer.rating': { $lt: 4.1 },
  },
  {
    projection: {
      _id: 0,
      title: 1,
      genres: 1,
      rating: "$tomatoes.viewer.rating",
    },
  }
).toArray();
writeJsonFile(good_commedies, 'data1');


/*
Find all Movies where Faye Dunaway is in the cast
*/
var movies_with_faye_dunaway = await movies.find(
  {
  cast: 'Faye Dunaway',
  },
  {
    projection: {
      _id: 0,
      title: 1,
      cast: 1,
    },
  }
).toArray();
writeJsonFile(movies_with_faye_dunaway, 'data2');

/*
Find all movies where the year is 1962 and 2016
*/
const movies_1962_2016 = await movies.find(
  {
    year: { $in: [1962, 2016] },
  },
  {
    projection: {
      _id: 0,
      title: 1,
      year: 1,
    },
  }
).toArray();
writeJsonFile(movies_1962_2016, 'data3');

/*
Find all movies that have won an award
*/
var movies_with_awards = await movies.find(
  {
  awards: { $exists: true, $ne: "" },
  },
  {
    projection: {
      _id: 0,
      title: 1,
      awards: 1,
    },
  }
).toArray();
writeJsonFile(movies_with_awards, 'data4');

/*
Find all movies that are both Western and Comedy
*/
const western_comedies = await movies.find(
  {
    genres: { $all: ["Western", "Comedy"] },
  },
  {
    projection: {
      _id: 0,
      title: 1,
      genres: 1,
    },
  }
).toArray();
writeJsonFile(western_comedies, 'data5');

/*
Find all movies that have 5 or more comments
*/
const movies_with_5_comments = await comments.aggregate([
  {
    $group: {
      _id: "$movie_id",
      commentCount: { $sum: 1 },
    },
  },
  {
    $match: {
      commentCount: { $gte: 5 },
    },
  },
  {
    $lookup: {
      from: "movies",
      localField: "_id",
      foreignField: "_id",
      as: "movie",
    },
  },
  {
    $unwind: "$movie",
  },
  {
    $project: {
      _id: 0,
      title: "$movie.title",
      commentCount: 1,
    },
  },
  {
    $sort: {
      commentCount: -1,
      title: 1,
    },
  },
]).toArray();
writeJsonFile(movies_with_5_comments, 'data6');

await client.close();