const ContactSkleton = () => {
    return (
        <div className="bg-bg p-[32px] rounded-xl border-2 border-gray1 dark:border-dark1 shadow-md animate-pulse flex flex-col items-center gap-3">
            <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full self-start" />
            <div className="w-14 h-14 bg-gray-300 dark:bg-gray-700 rounded-[5px]" />
            <div className="h-5 w-32 bg-gray-300 dark:bg-gray-700 rounded mt-3" />
            <div className="h-4 w-20 bg-gray-200 dark:bg-gray-600 rounded" />
            <div className="flex gap-3 mt-[32px]">
                <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-[5px]" />
                <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-[5px]" />
                <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-[5px]" />
            </div>
        </div>
    );
};

export default ContactSkleton;
