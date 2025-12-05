import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

let getToken: string| null;
getToken = localStorage.getItem("token");

export  const echo = new Echo({
    broadcaster: "pusher",
    key: import.meta.env.VITE_PUSHER_APP_KEY,
    cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
    forceTLS: true,
    authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
    auth: { headers: { Authorization: `Bearer ${getToken}`, Accept: "application/json" } },
});
