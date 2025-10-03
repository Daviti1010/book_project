import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import dotenv from 'dotenv'

dotenv.config();


const app = express();
const port = 3000;



const db = new pg.Client({
  user: process.env.USER,
  host: process.env.HOST,
  database: process.env.DATABASE,
  password: process.env.PASSWORD,
  port: process.env.PORT,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));



// async function gettingBookInfo() {
//     const result = await db.query("SELECT * FROM books");
//     const bookInfo = result.rows;

//     return bookInfo.map(book => ({
//     id: book.id,
//     name: book.name,
//     author: book.author,
//     rating: book.rating,
//     description: book.description,
//     year: book.release_date,
//   }));
// }

// app.get("/", async (req, res) => {
//     try {
//     const books = await gettingBookInfo();
//     res.render("index.ejs", {books: books});
//   } catch (err) {
//     console.error(err);
//     res.send("Error fetching data");
//   }
// });

app.get("/", async (req, res) => {
  try {
    const sort = req.query.sort;
    let query = "SELECT * FROM books";

    if (sort === "year") {
      query += " ORDER BY release_date DESC";
    } else if (sort === "rating") {
      query += " ORDER BY rating DESC";
    }

    const result = await db.query(query);
    const books = result.rows.map(book => ({
      id: book.id,
      name: book.name,
      author: book.author,
      rating: book.rating,
      description: book.description,
      year: book.release_date,
    }));

    res.render("index.ejs", { books });
  } catch (err) {
    console.error(err);
    res.send("Error fetching data");
  }
});


app.get("/add", (req, res) => {
  res.render("add.ejs");
});


app.post("/add", async (req, res) => {
  try {
    const { name, author, release_date, rating, description } = req.body;

    await db.query(
      "INSERT INTO books (name, author, release_date, rating, description) VALUES ($1, $2, $3, $4, $5)",
      [name, author, release_date, rating, description]
    );

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.send("Error saving player");
  }
});




app.get("/book/:id", async (req, res) => {
  try {
      const bookId = req.params.id; 
      const result = await db.query("SELECT * FROM books WHERE id = $1", [bookId]);
      const book = result.rows[0];

      if (!book) {
        res.send("Error!")
      }

    res.render("book.ejs", {book:book});

  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching book data");
  }
});


app.get("/edit/:id", async (req, res) => {
  try {
    const bookId = req.params.id;
    const result = await db.query("SELECT * FROM books WHERE id = $1", [bookId]);
    const book = result.rows[0];
    res.render("edit.ejs", { book });
  } catch (err) {
    console.error(err);
    res.send("Error loading book for edit");
  }
});


app.post("/edit/:id", async (req, res) => {
  try {
    const bookId = req.params.id;
    const { name, author, release_date, rating, description } = req.body;

    await db.query(
      "UPDATE books SET name=$1, author=$2, release_date=$3, rating=$4, description=$5 WHERE id=$6",
      [name, author, release_date, rating, description, bookId]
    );

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.send("Error updating book");
  }
});

app.post("/delete/:id", async (req, res) => {
  try {
    const bookId = req.params.id;
    await db.query("DELETE FROM books WHERE id = $1", [bookId]);
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.send("Error deleting player");
  }
});



app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
