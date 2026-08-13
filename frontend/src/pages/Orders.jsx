import TopButtons from "../components/TopButtons";
import OrderButton from "../components/UI/OrderDetails";
import OrderDetails from "../components/UI/OrderDetails";
import CustomerStatus from "../components/UI/CustomerStatus";
import { useState } from "react";

export default function Orders() {
    const [selectedOrder, setSelectedOrder] = useState(null);

    const users = [
        {
            orderId: "LF-B193C7EE",
            items: 2,
            customerName: "TEST Iteration Customer",
            mobileNumber: "4155550198",
            billAmount: 10,
            status: "Completed"
        },
        {
            orderId: "LF-3D7C4512",
            items: 2,
            customerName: "Safety Check",
            mobileNumber: "4155550190",
            billAmount: 14,
            status: "Completed"
        },
        {
            orderId: "LF-1005",
            items: 2,
            customerName: "UI Test Customer",
            mobileNumber: "15551234567",
            billAmount: 24,
            status: "Completed"
        },
        {
            orderId: "LF-1004",
            items: 2,
            customerName: "TEST Customer 428d02b9",
            mobileNumber: "15554582d02b",
            billAmount: 10,
            status: "Completed"
        },
        {
            orderId: "LF-1048",
            items: 3,
            customerName: "Maya Chen",
            mobileNumber: "4155550188",
            billAmount: 32,
            status: "Ready"
        }
    ];

    const statusStyle = {
        Pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
        Washing: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        Ready: "bg-green-500/10 text-green-400 border-green-500/20",
        Delivered: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    };


    return (
        <div className="min-h-screen bg-[#10171b] px-4 py-5 pb-24 sm:px-6 lg:px-10">

            {/* Header */}
            <header className="flex items-center justify-between gap-4">
                <div>
                    <p className="poppins-light text-xs text-[#8d9ca4] sm:text-sm">
                        WashMate Laundry
                    </p>

                    <h1 className="poppins-medium text-2xl sm:text-3xl">
                        Orders
                    </h1>
                </div>

                <TopButtons />
            </header>



            <div className="relative mt-7">

                {/* Left shadow */}
                <div className="
        pointer-events-none
        absolute left-0 top-0 bottom-0
        z-10 w-8
        bg-gradient-to-r
        from-[#10171b]
        to-transparent
        opacity-0
        transition-opacity duration-300
    " />

                {/* Buttons */}
                <div
                    className="
            flex gap-2
            overflow-x-auto
            scrollbar-hide
            pb-1
        "
                >
                    {["All Orders", "Pending", "In Progress", "Ready", "Completed"].map(
                        (filter, index) => (
                            <button
                                key={filter}
                                className={`
                        shrink-0
                        rounded-lg
                        border
                        px-4 py-2
                        text-xs
                        poppins-regular
                        transition-all duration-200

                        ${index === 0
                                        ? "border-[#35c1c5] bg-[#35c1c5]/10 text-[#35c1c5]"
                                        : "border-[#26343a] text-[#8d9ca4] hover:border-[#35c1c5]/50 hover:text-white"
                                    }
                    `}
                            >
                                {filter}
                            </button>
                        )
                    )}
                </div>

                {/* Right shadow */}
                <div className="
        pointer-events-none
        absolute right-0 top-0 bottom-0
        z-10 w-8
        bg-gradient-to-l
        from-[#10171b]
        to-transparent
    " />

            </div>



            <div className="mt-6 overflow-hidden rounded-xl border border-[#29373c] bg-[#151e22]">

                {users.map((user) => {

                    const initials = user.customerName
                        .split(" ")
                        .map((name) => name[0])
                        .join("")
                        .slice(0, 3)
                        .toUpperCase();

                    const statusStyles = {
                        Pending: "bg-yellow-100 text-yellow-700",
                        Washing: "bg-blue-100 text-blue-700",
                        Ready: "bg-emerald-100 text-emerald-700",
                        Completed: "bg-gray-100 text-gray-700",
                    };

                    return (
                        <div key={user.orderId}
                            onClick={() => setSelectedOrder(user)}
                            className="
                    group
                    px-4 py-4
                    border-b border-[#29373c]
                    last:border-b-0
                    cursor-pointer
                    transition-colors duration-200
                    hover:bg-[#192428]
                "
                        >

                            {/* Order ID */}
                            <div>
                                <p className="text-sm text-[#35c1c5] poppins-medium">
                                    {user.orderId}
                                </p>

                                <p className="mt-1 text-xs text-[#718087]">
                                    {user.items} items
                                </p>
                            </div>


                            {/* Customer */}
                            <div className="mt-3 flex items-center">

                                {/* Avatar */}
                                <div className="
                        flex size-8 shrink-0
                        items-center justify-center
                        rounded-full
                        bg-[#c8f0ed]
                        text-[10px]
                        font-bold
                        text-[#244044]
                    ">
                                    {initials}
                                </div>


                                {/* Customer details */}
                                <div className="ml-3 min-w-0">

                                    <h3 className="
                            truncate
                            text-sm
                            text-[#e0e7e9]
                            poppins-regular
                        ">
                                        {user.customerName}
                                    </h3>

                                    <p className="
                            mt-0.5
                            text-xs
                            text-[#718087]
                        ">
                                        +91 {user.mobileNumber}
                                    </p>

                                </div>


                                {/* Status + Arrow */}
                                <div className="ml-auto flex shrink-0 items-center gap-3">

                                    <span
                                        className={`
                                rounded-md
                                px-2.5 py-1.5
                                text-xs
                                poppins-medium
                                ${statusStyles[user.status]}
                            `}
                                    >
                                        {user.status}
                                    </span>

                                    <span className="
                            text-lg
                            text-[#718087]
                            transition-transform duration-200
                            group-hover:translate-x-1
                        ">
                                        ›
                                    </span>

                                </div>

                            </div>


                            {/* Bill */}
                            <p className="
                    mt-3
                    text-sm
                    poppins-medium
                    text-[#e4ebed]
                ">
                                ₹{user.billAmount.toFixed(2)}
                            </p>

                        </div>
                    );
                })}

            </div>
            {console.log(selectedOrder)}

            {selectedOrder && (
                <OrderDetails
                    user={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                />
            )}
        </div>

    );
}