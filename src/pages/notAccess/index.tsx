import {useAuth} from "@/context/AuthContext.tsx";
import {useNavigate} from "react-router-dom";





const NotAccess: React.FC = () => {
    const navigate = useNavigate();
    const {user} = useAuth()
    return (
        <div className={'w-full h-screen bg-gray-600 flex items-center justify-center text-xl text-gray-100 relative p-6'}>
            <button onClick={()=>navigate(-1)} type={'button'} className={'absolute top-20 left-20 bg-teal-500 py-1 px-2 rounded'}>O'rtga </button>
            {user?.name} sizga ushbu sahifaga kirishga ruxsat berilmagan
        </div>
    );
};


export default NotAccess;