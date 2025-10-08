import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const echo = new Echo({
  broadcaster: 'pusher',
  key: '52ed9e8125a77df1e1b6',
  cluster: 'ap3',
  forceTLS: true,
  // auth: yozilmaydi
});

export default echo;
