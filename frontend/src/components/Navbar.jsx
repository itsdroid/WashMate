export default function Navbar() {
    const items = [
        { icon: "/home.svg", label: "Home" },
        { icon: "/archive.svg", label: "Orders" },
        { icon: "/bell.svg", label: "Notifications" },
        { icon: "/user.svg", label: "Profile" },
    ];

    return (
        <nav className="fixed inset-x-0 bottom-0 h-16 w-full bg-zinc-900 backdrop-blur-md border-t border-gray-200">
            <div className="flex h-full items-center justify-around px-6">

                {items.map((item) => (
                    <div
                        key={item.label}
                        className="group flex h-12 min-w-16 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 transition-all duration-300 hover:bg-zinc-700"
                    >
                        <img
                            src={item.icon}
                            alt={item.label}
                            className="size-6 transition-transform duration-300 group-hover:scale-110"
                        />

                        <span
                            className="
                                max-w-0
                                overflow-hidden
                                whitespace-nowrap
                                opacity-0
                                -translate-x-2
                                transition-all
                                duration-300
                                group-hover:max-w-24
                                group-hover:translate-x-0
                                group-hover:opacity-100
                            "
                        >
                            {item.label}
                        </span>
                    </div>
                ))}

            </div>
        </nav>
    );
}