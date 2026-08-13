export default function OrderDetails({ user, onClose }) {

    const statusStyles = {
        pending: "border-[#314047] bg-[#121a1e] text-white",
        "In progress": "border-[#314047] bg-[#121a1e] text-white",
        ready: "border-[#314047] bg-[#121a1e] text-white",
        completed: "border-[#314047] bg-[#121a1e] text-white",
    };

    return (
        <div className="
            fixed inset-0 z-50
            flex items-center justify-center
            bg-black/50
            backdrop-blur-[2px]
            px-5
        ">

            <div className="
                w-full max-w-md
                rounded-xl
                border border-[#2c3b41]
                bg-[#1b2529]
                p-5
                shadow-2xl
            ">

                {/* Header */}
                <div className="flex items-start justify-between">

                    <div>
                        <p className="
                            text-[10px]
                            tracking-widest
                            text-[#7d8b91]
                            uppercase
                        ">
                            {user.orderId}
                        </p>

                        <h2 className="
                            mt-2
                            text-xl
                            text-[#e8eeee]
                            poppins-regular
                        ">
                            {user.customerName}
                        </h2>

                        <p className="
                            mt-1
                            text-xs
                            text-[#77868c]
                        ">
                            +91 {user.mobileNumber}
                        </p>
                    </div>


                    {/* Close */}
                    <button
                        onClick={onClose}
                        className="
                            flex size-8
                            items-center justify-center
                            rounded-md
                            border border-[#314047]
                            text-[#7d8b91]
                            transition-all duration-200
                            hover:border-[#35c1c5]
                            hover:text-[#35c1c5]
                        "
                    >
                        ×
                    </button>

                </div>


                {/* Status + Created */}
                <div className="
                    mt-5
                    flex items-center justify-between
                ">

                    <span className="
                        rounded-md
                        bg-[#edf5f4]
                        px-2.5 py-1
                        text-[10px]
                        font-medium
                        text-[#506066]
                    ">
                        {user.status}
                    </span>

                    <span className="
                        text-[10px]
                        text-[#7d8b91]
                    ">
                        Created today
                    </span>

                </div>


                {/* Divider */}
                <div className="my-4 border-t border-[#2b3a3f]" />


                {/* Order item */}
                <div className="flex items-start justify-between">

                    <div>
                        <p className="text-xs text-[#e1e8e9]">
                            {user.items} × Shirt
                        </p>

                        <p className="
                            mt-1
                            text-[10px]
                            text-[#718087]
                        ">
                            Wash
                        </p>
                    </div>

                    <p className="
                        text-xs
                        poppins-medium
                        text-[#e5ebec]
                    ">
                        ₹{user.billAmount.toFixed(2)}
                    </p>

                </div>


                {/* Item divider */}
                <div className="my-3 border-t border-[#2b3a3f]" />


                {/* Note */}
                <div className="
                    flex
                    items-center
                    gap-3
                    rounded-md
                    bg-[#151e22]
                    px-3 py-2.5
                ">
                    <span className="
                        text-[10px]
                        text-[#7d8b91]
                    ">
                        Note
                    </span>

                    <span className="
                        text-[10px]
                        text-[#d7dfe1]
                    ">
                        test
                    </span>
                </div>


                {/* Divider */}
                <div className="my-4 border-t border-[#2b3a3f]" />


                {/* Total */}
                <div className="flex items-center justify-between">

                    <span className="
                        text-xs
                        text-[#7d8b91]
                    ">
                        Total
                    </span>

                    <span className="
                        text-sm
                        poppins-medium
                        text-[#dce5e7]
                    ">
                        <span className="text-[#35c1c5]">
                            ₹
                        </span>
                        {user.billAmount.toFixed(2)}
                    </span>

                </div>


                {/* Update status */}
                <div className="mt-5">

                    <p className="
                        mb-2
                        text-[10px]
                        text-[#7d8b91]
                    ">
                        Update status
                    </p>

                    <div className="flex flex-wrap gap-1.5">

                        {[
                            "pending",
                            "In progress",
                            "ready",
                            "completed"
                        ].map((status) => (

                            <button
                                key={status}
                                className={`
                                    rounded-md
                                    border
                                    px-2.5 py-1.5
                                    text-[9px]
                                    transition-all duration-200
                                    hover:border-[#35c1c5]
                                    hover:text-[#35c1c5]
                                    ${statusStyles[status]}
                                `}
                            >
                                {status}
                            </button>

                        ))}

                    </div>

                </div>

            </div>

        </div>
    );
}