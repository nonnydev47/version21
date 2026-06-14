"use client"

import React, { useState } from 'react';
import { Search, MessageCircle, Book, HelpCircle, Mail, Phone, Clock, ChevronRight, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface FAQItem {
    question: string;
    answer: string;
}

interface SupportCategory {
    icon: React.ReactNode;
    title: string;
    description: string;
    link: string;
}

const faqs: FAQItem[] = [
    {
        question: "How do I create my first store on MarketBlack?",
        answer: "Creating your store is simple! Click on 'Get a Store' in your dashboard, select the free Hustler Plan, and follow the setup wizard. You'll be guided through naming your store, adding products, and customizing your storefront."
    },
    {
        question: "Is the store service really free?",
        answer: "Yes! We're offering our store services completely free with the Hustler Plan. No hidden fees, no credit card required. Start selling today with zero upfront costs."
    },
    {
        question: "How do I add products to my store?",
        answer: "Navigate to your store dashboard, click 'Add Product', and fill in the product details including name, description, price, and images. You can manage your entire inventory from the products section."
    },
    {
        question: "What payment methods do you support?",
        answer: "We support Paystack integration for seamless payments in Nigeria, accepting cards, bank transfers, and mobile money. More payment gateways are coming soon!"
    },
    {
        question: "How do I track my sales and orders?",
        answer: "Your dashboard provides real-time analytics on sales, orders, and customer data. You'll receive notifications for new orders and can manage fulfillment directly from your admin panel."
    },
    {
        question: "Can I customize my store's appearance?",
        answer: "Absolutely! Choose from multiple themes, customize colors, upload your logo, and arrange your products however you like. Make your store truly yours."
    }
];

const supportCategories: SupportCategory[] = [
    {
        icon: <Book className="w-6 h-6" />,
        title: "Documentation",
        description: "Explore our comprehensive guides and tutorials",
        link: "#docs"
    },
    {
        icon: <MessageCircle className="w-6 h-6" />,
        title: "Live Chat",
        description: "Chat with our support team in real-time",
        link: "#chat"
    },
    {
        icon: <Mail className="w-6 h-6" />,
        title: "Email Support",
        description: "Send us an email and we'll respond within 24 hours",
        link: "mailto:support@marketblack.com"
    },
    {
        icon: <Phone className="w-6 h-6" />,
        title: "Phone Support",
        description: "Call us during business hours for immediate help",
        link: "tel:+234"
    }
];

const tabs = [
    { value: "getting-started", label: "General" },
    { value: "store-management", label: "Store" },
    { value: "troubleshooting", label: "Issues" },
];


const HelpSupportPage: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState<string>('');

    return (
        <div className="min-h-screen bg-linear-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900 transition-colors duration-300 pt-8">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-linear-to-br from-emerald-900 to-green-950 dark:from-emerald-950 py-20 px-4 sm:px-6 lg:px-8">
                {/* Animated Background Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-emerald-500/20 rounded-full blur-[120px] animate-pulse" />
                    <div className="absolute bottom-[-20%] left-[-10%] w-96 h-96 bg-green-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
                    <Sparkles className="absolute top-[15%] right-[20%] w-6 h-6 text-emerald-400/30 animate-pulse" style={{ animationDelay: '0.3s' }} />
                    <Sparkles className="absolute bottom-[25%] left-[15%] w-5 h-5 text-green-400/30 animate-pulse" style={{ animationDelay: '0.7s' }} />
                </div>

                <div className="relative max-w-7xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 rounded-full px-4 py-2 mb-6 backdrop-blur-sm">
                        <HelpCircle className="w-4 h-4 text-emerald-400" />
                        <span className="text-sm font-semibold text-emerald-300">We're Here to Help</span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6">
                        Help & <span className="text-emerald-400">Support</span>
                    </h1>

                    <p className="text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto mb-10">
                        Find answers to your questions, explore guides, or connect with our support team
                    </p>

                    {/* Search Bar */}
                    <div className="max-w-2xl mx-auto">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 z-40 text-gray-400" />
                            <Input
                                type="text"
                                placeholder="Search for help articles, guides, FAQs..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-6 text-base bg-white/10 backdrop-blur-md border-white/20 text-white placeholder:text-gray-400 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Support Categories */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-linear-to-b from-white/40 via-white/30 to-white/40 z-30 relative dark:bg-none">
                <div className="grid grid-cols-1 500:grid-cols-2 lg:grid-cols-4 gap-6">
                    {supportCategories.map((category, index) => (
                        <Card
                            key={index}
                            className="group hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 hover:scale-105 border-gray-200 dark:border-gray-800 bg-white cursor-pointer"
                        >
                            <CardHeader>
                                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform duration-300">
                                    {category.icon}
                                </div>
                                <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">
                                    {category.title}
                                </CardTitle>
                                <CardDescription className="text-gray-600 dark:text-gray-400">
                                    {category.description}
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </section>

            <div className="text-center mb-10">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
                    Frequently Asked Questions
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-400">
                    Quick answers to common questions about MarketBlack
                </p>
            </div>

            <div className='flex flex-col pb-16 gap-y-16 gap-x-6 px-4 sm:px-6 md:gap-x-4 lg:px-8 md:grid md:grid-cols-2'>
                {/* FAQ Section */}
                <section className="bg-linear-to-b from-white/30 via-white/40 to-white/30 dark:bg-none z-30 relative md:h-125 md:overflow-hidden">
                    <Card className="border-gray-200 dark:border-gray-800 bg-white md:h-full">
                        <CardContent className="p-6 md:h-full md:px-4">
                            <div
                                className='md:overflow-y-auto md:h-full md:px-2 scrollbar-thin'
                            >
                                <Accordion type="single" collapsible className="space-y-4">
                                    {faqs.map((faq, index) => (
                                        <AccordionItem
                                            key={index}
                                            value={`item-${index}`}
                                            className="border border-gray-200 dark:border-gray-800 rounded-lg px-6 py-2 bg-gray-50 dark:bg-emerald-900/80"
                                        >
                                            <AccordionTrigger className="text-left font-semibold text-gray-900 dark:text-white/90 hover:text-emerald-600 dark:hover:text-emerald-400 hover:no-underline">
                                                {faq.question}
                                            </AccordionTrigger>
                                            <AccordionContent className="text-gray-700 dark:text-gray-200 pt-4 leading-relaxed md:mb-1 ">
                                                {faq.answer}
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            </div>
                        </CardContent>
                    </Card>
                </section>

                {/* Quick Links Tabs */}
                <section className="md:h-125 md:overflow-hidden">
                    <Tabs defaultValue="getting-started" className="w-full md:h-full">
                        <TabsList
                            className=" bg-gray-100 dark:bg-gray-900 rounded-xl gap-x-3 grid grid-cols-2 375:grid-cols-3 gap-2 w-full h-fit relative z-10 px-2 py-1 md:shrink-0"
                        >
                            {tabs.map((tab) => (
                                <TabsTrigger
                                    key={tab.value}
                                    value={tab.value}
                                    className="rounded-lg whitespace-nowrap px-4 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800"
                                >
                                    {tab.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <TabsContent value="getting-started" className='relative md:grow'>
                            <Card className="border-gray-200 dark:border-gray-800 md:h-full bg-linear-to-b from-green-50/50 dark:from-green-700 via-green-50/60 dark:via-green-700/90 to-green-50/10 dark:to-green-600">
                                <CardHeader>
                                    <CardTitle className="text-gray-900 dark:text-white">Getting Started with MarketBlack</CardTitle>
                                    <CardDescription className="text-gray-600 dark:text-white/70">
                                        Everything you need to launch your store
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                                        <ChevronRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                                        <div>
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Create Your Account</h4>
                                            <p className="text-sm text-gray-600 dark:text-white/70">Sign up and set up your profile in minutes</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                                        <ChevronRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                                        <div>
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Set Up Your Store</h4>
                                            <p className="text-sm text-gray-600 dark:text-white/70">Choose your plan and customize your storefront</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                                        <ChevronRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                                        <div>
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Add Your First Product</h4>
                                            <p className="text-sm text-gray-600 dark:text-white/70">Learn how to list products with photos and descriptions</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="store-management" className='relative md:grow'>
                            <Card className="border-gray-200 dark:border-gray-800 md:h-full bg-linear-to-b from-green-50/50 dark:from-green-700 via-green-50/60 dark:via-green-700/90 to-green-50/10 dark:to-green-600">
                                <CardHeader>
                                    <CardTitle className="text-gray-900 dark:text-white">Managing Your Store</CardTitle>
                                    <CardDescription className="text-gray-600 dark:text-white/70">
                                        Tips for running a successful store
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                                        <ChevronRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                                        <div>
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Inventory Management</h4>
                                            <p className="text-sm text-gray-600 dark:text-white/70">Track stock levels and manage product variants</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                                        <ChevronRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                                        <div>
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Order Fulfillment</h4>
                                            <p className="text-sm text-gray-600 dark:text-white/70">Process orders and manage shipping</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                                        <ChevronRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                                        <div>
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Analytics & Reports</h4>
                                            <p className="text-sm text-gray-600 dark:text-white/70">Understand your sales data and customer insights</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="troubleshooting" className='relative md:grow'>
                            <Card className="border-gray-200 md:h-full dark:border-gray-800 bg-linear-to-b from-green-50/50 dark:from-green-700 via-green-50/60 dark:via-green-700/90 to-green-50/10 dark:to-green-600">
                                <CardHeader>
                                    <CardTitle className="text-gray-900 dark:text-white">Common Issues & Solutions</CardTitle>
                                    <CardDescription className="text-gray-600 dark:text-white/70">
                                        Quick fixes for common problems
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                                        <ChevronRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                                        <div>
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Payment Issues</h4>
                                            <p className="text-sm text-gray-600 dark:text-white/70">Resolve payment processing problems</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                                        <ChevronRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                                        <div>
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Login Problems</h4>
                                            <p className="text-sm text-gray-600 dark:text-white/70">Reset your password or recover your account</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                                        <ChevronRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                                        <div>
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Product Upload Errors</h4>
                                            <p className="text-sm text-gray-600 dark:text-white/70">Fix issues with uploading product images and details</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </section>
            </div>

            {/* Contact Support CTA */}
            <section className="pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
                <Card className="border-gray-200 dark:border-gray-800 bg-white overflow-hidden relative">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMwMGQ2OGYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE2YzAtMS4xLjktMiAyLTJzMiAuOSAyIDItLjkgMi0yIDItMi0uOS0yLTJ6bTAgNGMwLTEuMS45LTIgMi0yczIgLjkgMiAyLS45IDItMiAyLTItLjktMi0yeiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />

                    <CardContent className="relative p-8 sm:p-12 text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-linear-to-br from-emerald-500 to-green-600 mb-6 shadow-lg shadow-emerald-500/30">
                            <MessageCircle className="w-8 h-8 text-white" />
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white mb-4">
                            Still Need Help?
                        </h2>

                        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
                            Our support team is available 24/7 to assist you. Get in touch and we'll respond as quickly as possible.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Button className="bg-linear-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-semibold px-8 py-6 text-base shadow-lg shadow-emerald-500/30">
                                <MessageCircle className="w-5 h-5 mr-2" />
                                Start Live Chat
                            </Button>

                            <Button variant="outline" className="border-2 border-emerald-600 dark:border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 font-semibold px-8 py-6 text-base">
                                <Mail className="w-5 h-5 mr-2" />
                                Email Support
                            </Button>
                        </div>

                        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            <Clock className="w-4 h-4" />
                            <span>Average response time: Under 2 hours</span>
                        </div>
                    </CardContent>
                </Card>
            </section>
        </div>
    );
};

export default HelpSupportPage;