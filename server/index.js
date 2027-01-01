const { createApp } = require('./app');

const port = Number.parseInt(process.env.PORT || '3001', 10);
const app = createApp();

app.listen(port, () => {
  console.log(`URL shortener API listening on http://localhost:${port}`);
});
