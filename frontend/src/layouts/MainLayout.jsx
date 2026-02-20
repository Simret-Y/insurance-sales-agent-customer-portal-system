import React from "react";
import MegaNavbar from "../components/layout/MegaNavbar";
import Footer from "../components/layout/Footer";
import { Outlet } from "react-router-dom";

const MainLayout = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col dark:bg-secondary-950">
            <MegaNavbar />
            <main className="flex-grow pt-[136px] lg:pt-[136px]">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
};

export default MainLayout;
