import React from "react";
import { motion } from "framer-motion";

// Board Member Photos
import mengist from "../../assets/management/mengist.jpg";
import hewan from "../../assets/management/hewan.jpg";
import yihun from "../../assets/management/yihun.jpg";
import mulat from "../../assets/management/mulat.jpg";
import ayten from "../../assets/management/ayten.jpg";
import getnet from "../../assets/management/getnet.jpg";
import kassahun from "../../assets/management/kassahun.jpg";
import tefera from "../../assets/management/tefera.jpg";
import biruh from "../../assets/management/biruh.jpg";

// Executive Management Photos
import yilma from "../../assets/management/yilma.jpg";
import berhanu from "../../assets/management/berhanu.jpg";
import rebecca from "../../assets/management/rebecca.jpg";
import dagem from "../../assets/management/dagem.jpg";
import abebe from "../../assets/management/abebe.jpg";
import nebere from "../../assets/management/nebere.jpg";
import dagim_g from "../../assets/management/dagim_g.jpg";
import gedlu from "../../assets/management/gedlu.jpg";
import selamawit from "../../assets/management/selamawit.jpg";
import mastewal from "../../assets/management/mastewal.png";
import desalegn from "../../assets/management/desalegn.jpg";
import yohannes from "../../assets/management/yohannes.jpg";
import elias from "../../assets/management/elias.png";

const boardMembers = [
    { name: "Ato Mengist Zebenay", position: "Chairperson", image: mengist },
    { name: "W.ro Hewan Moges", position: "V/Chairperson", image: hewan },
    { name: "Ato Yihun Meseret", position: "Member", image: yihun },
    { name: "Dr. Mulat Abegaz", position: "Member", image: mulat },
    { name: "Dr. Ayten Anemaw", position: "Member", image: ayten },
    { name: "Ato Getnet Mossie", position: "Member", image: getnet },
    { name: "Ato Kassahun Birlie", position: "Member", image: kassahun },
    { name: "Ato Tefera Desta", position: "Member", image: tefera },
    { name: "Ato Biruh Tesfaye", position: "Member", image: biruh },
];

const executiveManagement = [
    { name: "Ato Yilma Gebrie", position: "Chief Executive Officer", image: yilma },
    { name: "Ato Berhanu Kiber", position: "Executive Officer, Marketing & Business Dev.", image: berhanu },
    { name: "Wro. Rebecca Legesse", position: "Executive Officer, Life Assurance", image: rebecca },
    { name: "Ato Dagem Abebe", position: "Executive Officer, Claim Dept.", image: dagem },
    { name: "Ato Elias Seyoum", position: "Executive Officer, Underwriting & Branch Operation", image: elias },
    { name: "Ato Abebe Sisay", position: "Executive Officer, HR & Property Admin.", image: abebe },
    { name: "Ato Nebere Degsew", position: "Executive Officer, Internal Audit", image: nebere },
    { name: "Ato Dagim Girmachew", position: "Executive Officer, ICT Dept.", image: dagim_g },
    { name: "Ato Gedlu Dejene", position: "Executive Officer, Engineering Dept.", image: gedlu },
    { name: "W.ro Selamawit Yonas", position: "Chief Risk & Compliance Officer", image: selamawit },
    { name: "Ato Mastewal Araga", position: "Board Secretary", image: mastewal },
    { name: "Ato Desalegn Beyene", position: "Manager, Legal Service", image: desalegn },
    { name: "Ato Yohannes Solomon", position: "Manager, Reinsurance Service", image: yohannes },
];

const ManagementPage = () => {
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-secondary-950 font-sans pb-20 transition-colors duration-500">
            {/* Hero Section */}
            <section className="bg-primary-900 text-white pt-40 pb-20 text-center">
                <div className="max-w-4xl mx-auto px-4">
                    <h1 className="text-5xl font-black font-heading mb-4">Leadership & Board</h1>
                    <p className="text-xl text-gray-400">Guiding Tsehay Insurance towards excellence with integrity and expertise.</p>
                </div>
            </section>

            {/* Board of Directors */}
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-gray-900 font-heading">Board of Directors</h2>
                    <div className="h-1.5 w-24 bg-secondary-500 mx-auto mt-4 rounded-full"></div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
                    {boardMembers.map((member, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="text-center group"
                        >
                            <div className="relative mb-4 overflow-hidden rounded-2xl aspect-[4/5] bg-gray-200">
                                <img
                                    src={member.image}
                                    alt={member.name}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 grayscale group-hover:grayscale-0"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-primary-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                                    <span className="text-white text-xs font-bold uppercase tracking-widest">{member.position}</span>
                                </div>
                            </div>
                            <h3 className="font-bold text-gray-900">{member.name}</h3>
                            <p className="text-xs text-gray-500 uppercase tracking-tighter mt-1">{member.position}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Executive Management */}
            <section className="py-20 bg-white border-t border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 font-heading">Executive Management</h2>
                        <div className="h-1.5 w-24 bg-primary-500 mx-auto mt-4 rounded-full"></div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
                        {executiveManagement.map((member, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="text-center group"
                            >
                                <div className="relative mb-4 overflow-hidden rounded-2xl aspect-[4/5] bg-gray-200">
                                    <img
                                        src={member.image}
                                        alt={member.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 grayscale group-hover:grayscale-0"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-primary-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4 text-left">
                                        <span className="text-white text-[10px] font-bold uppercase tracking-widest">{member.position}</span>
                                    </div>
                                </div>
                                <h3 className="font-bold text-gray-900 text-sm">{member.name}</h3>
                                <p className="text-[10px] text-gray-500 uppercase tracking-tighter mt-1">{member.position}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ManagementPage;
