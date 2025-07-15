import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface FooterLink {
    label: string;
    href: string;
}

interface FooterSection {
    title: string;
    links: FooterLink[];
}

const Footer: React.FC = () => {
    const footerSections: FooterSection[] = [
        // {
        //     title: 'Navigation',
        //     links: [
        //         { label: 'Cart', href: '/cart' },
        //         { label: 'Wishlist', href: '/wishlist' },
        //         { label: 'Blogs', href: '/blogs' },
        //     ],
        // },
        {
            title: 'Follow us',
            links: [
                { label: 'Github', href: 'https://github.com' },
                { label: 'Discord', href: 'https://discord.com' },
                { label: 'Youtube', href: 'https://youtube.com' },
            ],
        },
        {
            title: 'Legal',
            links: [
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Terms', href: '/terms' },
                { label: 'Conditions', href: '/conditions' },
            ],
        },
    ];

    return (
        <footer className="bg-black text-white py-8 mt-auto w-full max-w-[90rem] mx-auto">
            <div className="max-w-6xl mx-auto px-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 md:gap-6 lg:gap-12 items-start">
                    {/* Logo */}
                    <div className="flex justify-center md:justify-start lg:justify-start">
                        <Link
                            href="/"
                            className="flex items-center text-xl font-semibold text-white hover:text-gray-300 transition-colors duration-300"
                        >
                            <Image src="/logo.png" alt="logo" width={160} height={160} />
                        </Link>
                    </div>

                    {/* Footer Sections */}
                    {footerSections.map((section, index) => (
                        <div key={index} className="text-center md:text-left">
                            <h3 className="text-base font-medium mb-6 text-white">
                                {section.title}
                            </h3>
                            <ul className="space-y-3">
                                {section.links.map((link, linkIndex) => (
                                    <li key={linkIndex}>
                                        <Link
                                            href={link.href}
                                            className="text-gray-400 text-sm hover:text-white transition-colors duration-300"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </footer>
    );
};

export default Footer;