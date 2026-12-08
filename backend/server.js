require('dotenv').config({ quiet: true });
const express = require('express');

const app = express();
app.use(express.json());

app.get('/', function (req, res) {
  res.json({ message: 'SwiftParcel API is running.' });
});

const port = process.env.PORT || 3000;
app.listen(port, '127.0.0.1', function () {
  console.log(`SwiftParcel API running at http://127.0.0.1:${port}`);
});
