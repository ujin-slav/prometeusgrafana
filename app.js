const express = require('express');
const client = require('prom-client');
const responseTime = require('response-time');

const app = express();

// Очищаем существующие метрики
client.register.clear();

// Собираем стандартные метрики Node.js
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({ timeout: 5000 });

// Счетчик HTTP запросов
const httpRequestCounter = new client.Counter({
  name: 'http_requests_total',
  help: 'Общее количество HTTP запросов',
  labelNames: ['method', 'route', 'status_code']
});

// Гистограмма времени ответа
const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Длительность HTTP запросов в секундах',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.001, 0.01, 0.1, 0.5, 1, 2, 5]
});

// Middleware для сбора метрик
app.use(responseTime((req, res, time) => {
  const route = req.route ? req.route.path : req.path;
  httpRequestCounter.inc({
    method: req.method,
    route: route,
    status_code: res.statusCode
  });
  
  httpRequestDuration.observe({
    method: req.method,
    route: route,
    status_code: res.statusCode
  }, time / 1000); // конвертируем мс в секунды
}));

// Эндпоинт для метрик Prometheus
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

// Ваши обычные эндпоинты
app.get('/api/users', (req, res) => {
  // симуляция работы
  setTimeout(() => {
    res.json({ users: ['Alice', 'Bob', 'Charlie'] });
  }, Math.random() * 1000);
});

app.get('/api/products', (req, res) => {
  setTimeout(() => {
    res.json({ products: ['Laptop', 'Phone', 'Tablet'] });
  }, Math.random() * 500);
});

app.post('/api/order', (req, res) => {
  setTimeout(() => {
    res.json({ success: true, orderId: Date.now() });
  }, Math.random() * 1500);
});

app.listen(3000, () => {
  console.log('Server running on port 3000 with metrics');
});