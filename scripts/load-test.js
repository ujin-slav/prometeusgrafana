import http from 'k6/http';
import { sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },    // разгон до 10 пользователей
    { duration: '1m', target: 10 },     // удержание
    { duration: '30s', target: 50 },    // разгон до 50
    { duration: '2m', target: 50 },     // удержание
    { duration: '30s', target: 10 },    // снижение
    { duration: '30s', target: 0 },     // завершение
  ],
};

export default function () {
  const endpoints = [
    'http://express-app:3000/api/users',
    'http://express-app:3000/api/products',
    'http://express-app:3000/api/order'
  ];
  
  const randomEndpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
  
  if (randomEndpoint.includes('order')) {
    http.post(randomEndpoint, JSON.stringify({ item: 'test' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } else {
    http.get(randomEndpoint);
  }
  
  sleep(Math.random() * 2);
}