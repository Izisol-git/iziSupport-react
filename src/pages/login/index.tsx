import {useEffect} from "react"
import {useNavigate} from "react-router-dom"
import {useForm} from "react-hook-form"
import {z} from "zod"
import {useAuth} from '@/context/AuthContext';
import {zodResolver} from "@hookform/resolvers/zod"
import {useState} from "react"
import {FaEye, FaEyeSlash, FaSpinner} from "react-icons/fa"
import Image from "../../assets/login-left-icon.webp"

const loginSchema = z.object({
    email: z.string().email({message: "Email noto'g'ri"}),
    password: z.string().min(6, {message: "Parol kamida 6ta belgidan iborat bo'lishi kerak"}),
})
type LoginForm = z.infer<typeof loginSchema>



// interface User {
//     id: number;
//     department_id: number;
//     name: string;
//     email: string;
//     email_verified_at: string | null;
//     role: string;
//     telegram: string;
//     phone: string;
//     created_at: string;
//     updated_at: string;
// }


const Login = () => {
    const navigate = useNavigate()
    const [serverError, setServerError] = useState<string>("")
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const {login} = useAuth()
    const {
        register,
        handleSubmit,
        formState: {errors, isSubmitting},
    } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    })

    useEffect(() => {
        const token = localStorage.getItem("token")
        if (token) {
            navigate("/dashboard")
        }
    }, [navigate])

    const onSubmit = async (data: LoginForm) => {
        setServerError("")
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(data),
            })
            let result: any = null
            try {
                const text = await res.text()
                result = text ? JSON.parse(text) : null
                console.log(result)

                login(result?.token , result?.user)

            } catch (e) {
                console.warn("JSON parse xatosi yoki bo'sh javob:", e)
            }
            if (!res.ok) {
                throw new Error(result?.message || "Login failed")
            }
            if (!result?.token) {
                throw new Error("Server token qaytarmadi")
            }
            localStorage.setItem("token", result.token)
            localStorage.setItem("user", JSON.stringify(result.user))

            if (result.user.role === "superadmin") {
                navigate("/dashboard")
            } else if (result.user.role === "user") {
                navigate("/notification")
            }

        } catch (err: any) {
            setServerError(err.message || "Noma'lum xatolik")
        }
    }

    return (
        <div className="min-h-screen bg-[#EFF3FD] dark:bg-gray-900 flex items-center justify-center p-4">
            <div
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden max-w-4xl w-full grid md:grid-cols-2">
                <div className="bg-gray-50 dark:bg-gray-700 p-8 flex items-center justify-center">
                    <div className="relative">
                        <img src={Image} alt="IziSupport image"/>
                    </div>
                </div>
                <div className="p-8 flex flex-col justify-center">
                    <div className="mb-8 text-center">
                        <div className="inline-flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-xl">I</span>
                            </div>
                            <span className="text-2xl font-bold text-gray-800 dark:text-gray-100">IziSupport</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {serverError && (
                            <div
                                className="bg-rose-50 dark:bg-rose-900 border border-rose-200 dark:border-rose-700 text-rose-600 dark:text-rose-400 px-4 py-3 rounded-lg text-sm">
                                {serverError}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label htmlFor="email"
                                   className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                {...register("email")}
                                className={`w-full px-4 py-3 border outline-none rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-colors ${
                                    errors.email
                                        ? "border-rose-500 dark:border-rose-400"
                                        : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                }`}
                            />
                            {errors.email &&
                                <p className="text-rose-500 dark:text-rose-400 text-sm mt-1">{errors.email.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password"
                                   className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    {...register("password")}
                                    className={`w-full px-4 py-3 pr-12 border outline-none rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-colors ${
                                        errors.password
                                            ? "border-rose-500 dark:border-rose-400"
                                            : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100"
                                >
                                    {showPassword ? <FaEyeSlash/> : <FaEye/>}
                                </button>
                            </div>
                            {errors.password &&
                                <p className="text-rose-500 dark:text-rose-400 text-sm mt-1">{errors.password.message}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`w-full font-medium py-3 outline-none px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 ${
                                isSubmitting
                                    ? "bg-purple-400 cursor-not-allowed"
                                    : "bg-purple-500 hover:bg-purple-600"
                            } text-white`}
                        >
                            {isSubmitting && <FaSpinner className="animate-spin"/>}
                            {isSubmitting ? "" : "Login"}
                        </button>
                    </form>
                </div>
            </div>
        </div>

    )
}

export default Login
