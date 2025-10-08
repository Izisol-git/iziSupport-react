import {lazy, Suspense, useEffect} from "react";
import {BrowserRouter as Router, Navigate, Route, Routes} from "react-router-dom";
import {ToastContainer} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import PrivateRoute from "./components/PrivateRoute";
import PublicRoute from "./components/PublicRoute";
import Layout from "./layout";
import Loader from "./components/loader";
import {registerSW} from "virtual:pwa-register";

const Dashboard = lazy(() => import("./pages/dashboard"));
const Notification = lazy(() => import("./pages/notification"));
const Contact = lazy(() => import("./pages/contact"));
const AddTicket = lazy(() => import("./pages/addTicket"));
const Team = lazy(() => import("./pages/team"));
const Department = lazy(() => import("./pages/department"));
const Users = lazy(() => import("./pages/users"));
const Category = lazy(() => import("./pages/category"));
const Login = lazy(() => import("./pages/login"));
const Chat = lazy(() => import("./pages/chat"))
const App = () => {


    registerSW({
        immediate: true,
        onNeedRefresh() {
            console.log("🔄 Yangi versiya mavjud, sahifani refresh qiling!")
        },
        onOfflineReady() {
            console.log("✅ Ilova offline rejimga tayyor!")
        },
        onRegistered(registration) {
            console.log("📲 Service Worker ro‘yxatdan o‘tdi:", registration)
        },
        onRegisterError(err) {
            console.error("❌ Service Worker xatosi:", err)
        },
    })


    useEffect(() => {
        if ("serviceWorker" in navigator) {
            window.addEventListener("load", () => {
                navigator.serviceWorker
                    .register("/sw.js")
                    .then((registration) => {
                        console.log("Service Worker registered:", registration);
                    })
                    .catch((error) => {
                        console.error("Service Worker registration failed:", error);
                    });
            });
        }
    }, []);



    return (
        <Router>
            <ToastContainer position="top-right" autoClose={2000}/>

            <Suspense
                fallback={
                    <Loader/>
                }
            >
                <Routes>
                    <Route
                        path="/login"
                        element={
                            <PublicRoute>
                                <Login/>
                            </PublicRoute>
                        }
                    />
                    <Route
                        element={
                            <PrivateRoute>
                                <Layout/>
                            </PrivateRoute>
                        }
                    >
                        <Route path="/dashboard" element={<Dashboard/>}/>
                        <Route path="/users" element={<Users/>}/>
                        <Route path="/notification" element={<Notification/>}/>
                        <Route path="/contact" element={<Contact/>}/>
                        <Route path="/add-ticket" element={<AddTicket/>}/>
                        <Route path="/team" element={<Team/>}/>
                        <Route path="/department" element={<Department/>}/>
                        <Route path="/category" element={<Category/>}/>
                        <Route path="/chat" element={
                            <Chat/>
                        }/>
                    </Route>

                    <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
                    {/* <Route path="*" element={<Navigate to="/dashboard" replace />} /> */}
                </Routes>
            </Suspense>
        </Router>
    );
};

export default App;
