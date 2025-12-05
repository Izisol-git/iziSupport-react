import { Phone, MessageCircle, MoreHorizontal } from "lucide-react";
import { FaTelegramPlane } from "react-icons/fa";

interface ContactCardProps {
    id: number;
    name: string;
    role: string;
    isFavorite: boolean;
    telegram: string;
    phone: string;
}

const ContactCard: React.FC<ContactCardProps> = ({
    name,
    role,
    telegram,
    phone,
}) => {
    return (
        <div className="bg-white p-4 sm:p-6 rounded-xl flex flex-col items-center gap-2 sm:gap-3 relative border-2 border-gray-200 shadow-md group transition-colors dark:bg-bgDarkTwo">
            <div className="absolute top-2 right-2 sm:top-3 sm:right-3 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal size={16} className="text-gray-400" />
            </div>

            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-md from-red-100 to-blue-200 bg-gradient-to-tl   relative flex items-center justify-center">
                {
                    name.split(" " , 2).map((name: string) => (
                        <span className={'font-bold text-xl '}>{name[0]}</span>
                    ))
                }
                <span className="absolute bottom-1 right-1 w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full border-2 border-white" />
            </div>

            <h3 className="text-black font-bold text-lg sm:text-xl text-center dark:text-gray-300">{name}</h3>
            <p className="text-gray-400 text-xs sm:text-sm text-center">{role}</p>

            <div className="flex gap-2 sm:gap-3 mt-4 sm:mt-6">
                <a
                    href={`https://t.me/${telegram.replace('@', '')}`}
                    target="_blank"
                    className="p-2 sm:p-3 bg-purple-500 rounded-md transition hover:bg-purple-500/50"
                    title="Telegram"
                >
                    <FaTelegramPlane color={'white'} size={20} className=" " />
                </a>
                <a
                    href={`tel:${phone}`}
                    className="p-2 sm:p-3 bg-whatsapp-blue rounded-md transition hover:bg-whatsapp-blue/50"
                    title="Telefon"
                >
                    <Phone color={'white'} size={20} className="text-blue" />
                </a>
                <a
                    href={`sms:${phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-whatsapp-green rounded-md transition hover:bg-whatsapp-green/50"
                    title="Xabar yuborish"
                >
                    <MessageCircle color={'white'} size={20} className="text-blue" />
                </a>
            </div>
        </div>
    );
};

export default ContactCard;