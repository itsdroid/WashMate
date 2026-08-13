import { NavLink } from "react-router-dom";

export default function Navbar() {

    const items = [
        {
            icon: "/home.svg",
            label: "Home",
            path: "/"
        },
        {
            icon: "/archive.svg",
            label: "Orders",
            path: "/orders"
        },
        {
            icon: "/bell.svg",
            label: "Notifications",
            path: "/notifications"
        },
        {
            icon: "/user.svg",
            label: "Profile",
            path: "/profile"
        }
    ];

    return (
        <nav className="fixed inset-x-0 bottom-0 h-16 w-full  backdrop-blur-md border-t border-gray-200">

            <div className="flex h-full items-center justify-around px-6">

                {items.map((item) => (

                    <NavLink
                        key={item.label}
                        to={item.path}
                        className={({ isActive }) =>
                            `group flex h-12 items-center justify-center gap-2
                            rounded-xl px-3 cursor-pointer
                            transition-all duration-300
                            ${isActive ? "bg-[#183b47]" : ""}`
                        }
                    >

                        {({ isActive }) => (
                            <>
                                <img
                                    src={item.icon}
                                    alt={item.label}
                                    className={`
                                        size-6
                                        transition-transform duration-300
                                        ${isActive ? "scale-110" : "group-hover:scale-110"}
                                    `}
                                />

                                <span
                                    className={`
                                        whitespace-nowrap
                                        overflow-hidden
                                        transition-all duration-300

                                        ${isActive
                                            ? "max-w-24 opacity-100 translate-x-0"
                                            : "max-w-0 opacity-0 -translate-x-2 group-hover:max-w-24 group-hover:opacity-100 group-hover:translate-x-0"
                                        }
                                    `}
                                >
                                    {item.label}
                                </span>
                            </>
                        )}

                    </NavLink>
                ))}

            </div>

        </nav>
    );
}