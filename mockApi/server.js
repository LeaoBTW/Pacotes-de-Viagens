const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();
const cors = require('cors');

server.use(cors());
server.use(middlewares);
server.use(jsonServer.bodyParser);

server.get('/packages/random', (req, res) => {
  const db = router.db;
  const packages = db.get('packages').value();
  const count = parseInt(req.query.count) || 5;
  
  const shuffled = [...packages].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, count);
  
  res.json(selected);
});

server.get('/packages/random/:id', (req, res) => {
  const db = router.db;
  const packages = db.get('packages').value();
  const randomPackage = packages[Math.floor(Math.random() * packages.length)];
  
  res.json(randomPackage);
});

server.use(router);

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Mock API rodando em http://localhost:${PORT}`);
});
