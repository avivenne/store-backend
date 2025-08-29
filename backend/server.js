const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const bodyParser = require('body-parser');

const app = express();
// قم بتغيير الرابط التالي إلى رابط موقعك على GitHub Pages
const corsOptions = {
    origin: 'https://avivenne.github.io',
    optionsSuccessStatus: 200 
};

app.use(cors(corsOptions));
app.use(express.json());
const port = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root', // Your MySQL username
    password: '', // Your MySQL password
    database: 'store_db' // The database name we're using
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to the database:', err.stack);
        return;
    }
    console.log('Connected to database as id ' + connection.threadId);
});

// Configure Multer for file storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Serve static images from the 'uploads' folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// New route to handle file uploads
app.post('/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }
    const imageUrl = `http://localhost:3000/uploads/${req.file.filename}`;
    res.json({ imageUrl: imageUrl });
});

// GET all products
app.get('/products', (req, res) => {
    connection.query('SELECT * FROM products ORDER BY product_id DESC', (error, results) => {
        if (error) {
            console.error('Error fetching products:', error);
            return res.status(500).send(error);
        }
        res.json(results);
    });
});

// POST a new product (updated to include description and image)
app.post('/products', (req, res) => {
    const { product_name, product_price, product_description, product_image } = req.body;
    const sql = 'INSERT INTO products (product_name, product_price, product_description, product_image) VALUES (?, ?, ?, ?)';
    connection.query(sql, [product_name, product_price, product_description, product_image], (error, results) => {
        if (error) {
            console.error('Error adding product:', error);
            return res.status(500).send(error);
        }
        res.status(201).json({ message: 'Product added successfully', id: results.insertId });
    });
});

// DELETE a product
// DELETE a product
app.delete('/products/:id', (req, res) => {
  const productId = req.params.id;
  const sql = 'DELETE FROM products WHERE product_id = ?';

  connection.query(sql, productId, (err, result) => {
    if (err) {
      console.error('Error deleting product:', err);
      return res.status(500).json({ error: 'Failed to delete product' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json({ message: 'Product deleted successfully' });
  });
});

// Start the server
app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});