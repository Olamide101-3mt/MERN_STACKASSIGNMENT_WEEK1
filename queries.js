// queries.cjs (or queries.js if you’re using ES module syntax)
const { MongoClient } = require("mongodb");

const uri = "mongodb://localhost:27017";
const dbName = "plp_bookstore";
const collectionName = "books";

const client = new MongoClient(uri);

async function runQueries() {
  try {
    await client.connect();
    const db = client.db(dbName);
    const books = db.collection(collectionName);

    console.log("Connected to database ✅");

    // --- BASIC QUERIES ---
    // 1️⃣ Find all books in a specific genre
    // const fictionBooks = await books.find({ genre: "Fiction" }).toArray();
    // console.log("Fiction books:", fictionBooks);

    // 2️⃣ Find books published after a certain year
    // const recentBooks = await books.find({ published_year: { $gt: 2010 } }).toArray();
    // console.log("Books after 2010:", recentBooks);

    // 3️⃣ Find books by a specific author
    // const orwellBooks = await books.find({ author: "George Orwell" }).toArray();
    // console.log("George Orwell books:", orwellBooks);

    // 4️⃣ Update the price of a specific book
    // await books.updateOne({ title: "1984" }, { $set: { price: 15.99 } });

    // 5️⃣ Delete a book by its title
    // await books.deleteOne({ title: "Moby Dick" });

    // --- ADVANCED QUERIES ---
    // 6️⃣ Find books in stock and published after 2010
    // const availableRecentBooks = await books.find({
    //   in_stock: true,
    //   published_year: { $gt: 2010 }
    // }).project({ title: 1, author: 1, price: 1 }).toArray();
    // console.log(availableRecentBooks);

    //--- AGGREGATION PIPELINES ---
   // 7️⃣ Average price of books by genre
    const avgPriceByGenre = await books.aggregate([
      { $group: { _id: "$genre", avgPrice: { $avg: "$price" } } }
    ]).toArray();
    console.log(avgPriceByGenre);

   // 8️⃣ Author with the most books
    const topAuthor = await books.aggregate([
      { $group: { _id: "$author", totalBooks: { $sum: 1 } } },
      { $sort: { totalBooks: -1 } },
      { $limit: 1 }
    ]).toArray();
    console.log(topAuthor);

    //9️⃣ Group books by decade
    const booksByDecade = await books.aggregate([
      { $group: {
        _id: { $subtract: [ { $divide: ["$published_year", 10] }, { $mod: [ { $divide: ["$published_year", 10] }, 1 ] } ] },
        count: { $sum: 1 }
      }}
    ]).toArray();
    console.log(booksByDecade);

    //--- INDEXING ---
   // 10️⃣ Create indexes and test performance
    await books.createIndex({ title: 1 });
    await books.createIndex({ author: 1, published_year: 1 });

    const explainResult = await books.find({ title: "1984" }).explain("executionStats");
    console.log("Explain output:", explainResult);

  } catch (err) {
    console.error("Error:", err);
  } finally {
    await client.close();
    console.log("Connection closed 📴");
  }
}

runQueries();
