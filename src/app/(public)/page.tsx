"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Star, Truck, Shield, Heart } from "lucide-react";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  visible: {
    transition: { staggerChildren: 0.15 },
  },
};

const categories = [
  { name: "Traditional Sweets", emoji: "🍯", color: "from-amber-100 to-orange-100" },
  { name: "Snacks", emoji: "🍿", color: "from-yellow-100 to-amber-100" },
  { name: "Halwa", emoji: "🍮", color: "from-orange-100 to-red-100" },
  { name: "Laddu", emoji: "🟡", color: "from-yellow-100 to-yellow-200" },
  { name: "Murukku", emoji: "🥨", color: "from-amber-100 to-yellow-100" },
  { name: "Festival Special", emoji: "🎉", color: "from-pink-100 to-purple-100" },
];

const features = [
  { icon: Star, title: "Premium Quality", desc: "Made with the finest ingredients" },
  { icon: Truck, title: "Fast Delivery", desc: "Fresh sweets at your doorstep" },
  { icon: Shield, title: "100% Hygienic", desc: "Prepared in clean environment" },
  { icon: Heart, title: "Made with Love", desc: "Traditional recipes, modern taste" },
];

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[600px] py-20 lg:py-32 overflow-hidden">
        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>
        {/* Dark Overlay for text readability */}
        <div className="absolute inset-0 bg-black/55" />

        <div className="container relative z-10 mx-auto px-4">
          <div className="flex flex-col items-center gap-8 lg:flex-row lg:gap-16">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="flex-1 text-center lg:text-left"
            >
              <motion.div variants={fadeInUp}>
                <span className="mb-4 inline-block rounded-full bg-candy-yellow/30 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
                  🍬 Welcome to Gemini Sweets
                </span>
              </motion.div>
              <motion.h1
                variants={fadeInUp}
                className="mb-6 text-4xl font-extrabold leading-tight text-white md:text-6xl"
              >
                Taste the <span className="text-candy-yellow">Tradition</span>,{" "}
                <span className="text-candy-orange">Savor</span> the Joy!
              </motion.h1>
              <motion.p
                variants={fadeInUp}
                className="mb-8 max-w-lg text-lg text-gray-200"
              >
                Discover our handcrafted collection of traditional sweets and snacks. 
                Every bite tells a story of generations of sweetness.
              </motion.p>
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-4 justify-center lg:justify-start">
                <Link href="/shop">
                  <Button size="lg" className="gap-2 bg-candy-green text-lg text-white hover:bg-candy-green/90">
                    Shop Now <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button size="lg" variant="outline" className="text-lg border-white text-candy bg-green-700 hover:bg-white/10">
                    Contact Us
                  </Button>
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, type: "spring" }}
              className="flex-1 flex justify-center"
            >
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-white/10 blur-2xl scale-110" />
                <Image
                  src="/gemini_sweets-logo.png"
                  alt="Gemini Sweets"
                  width={400}
                  height={400}
                  className="relative z-10 drop-shadow-2xl"
                  priority
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={stagger}
        className="py-16 bg-white"
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {features.map((feature) => (
              <motion.div key={feature.title} variants={fadeInUp}>
                <Card className="text-center border-0 shadow-none hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-candy-green/10">
                      <feature.icon className="h-7 w-7 text-candy-green" />
                    </div>
                    <h3 className="font-semibold">{feature.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{feature.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      

      {/* About Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={stagger}
        className="py-20 bg-white"
      >
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center gap-12 lg:flex-row">
            <motion.div variants={fadeInUp} className="flex-1">
              <div className="relative mx-auto max-w-md">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-candy-green/20 to-candy-yellow/20 blur-xl" />
                <Image
                  src="/gemini_sweets-logo.png"
                  alt="About Gemini Sweets"
                  width={350}
                  height={350}
                  className="relative rounded-3xl"
                />
              </div>
            </motion.div>
            <motion.div variants={fadeInUp} className="flex-1 space-y-6">
              <h2 className="text-3xl font-bold text-candy-green md:text-4xl">
                About Gemini Sweets
              </h2>
              <p className="text-lg text-gray-600">
                For generations, Gemini Sweets has been the trusted name in traditional 
                sweets and snacks. Our commitment to quality, taste, and hygiene has made
                us the favorite choice of millions.
              </p>
              <p className="text-gray-600">
                Every product is crafted using time-honored recipes passed down through 
                generations, using only the finest and freshest ingredients. From classic 
                Mysore Pak to crunchy Murukku, we bring the authentic taste of tradition 
                to your celebrations.
              </p>
              <Link href="/shop">
                <Button className="gap-2 bg-candy-green mt-4 hover:bg-candy-green/90">
                  Explore Our Collection <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Team Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={stagger}
        className="py-20 bg-gray-50"
      >
        <div className="container mx-auto px-4">
          <motion.div variants={fadeInUp} className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-candy-green md:text-4xl">
              Meet Our Team
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-600">
              The passionate souls behind Gemini Sweets, dedicated to bringing you the finest 
              traditional sweets and creating memorable moments for your celebrations.
            </p>
          </motion.div>

          <div className="grid gap-8 md:grid-cols-3">
            {/* Owner */}
            <motion.div variants={fadeInUp}>
              <Card className="overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-shadow">
                <div className="relative h-80 w-full overflow-hidden bg-gray-200">
                  <Image
                    src="/owner.jpeg"
                    alt="Owner"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-6 text-center">
                  <h3 className="text-xl font-bold text-gray-900">Owner</h3>
                  <p className="mt-2 text-sm text-gray-600">
                    Visionary leader steering Gemini Sweets with passion and excellence.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Co-Owner */}
            <motion.div variants={fadeInUp}>
              <Card className="overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-shadow">
                <div className="relative h-80 w-full overflow-hidden bg-gray-200">
                  <Image
                    src="/co-owner.jpeg"
                    alt="Co-Owner"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-6 text-center">
                  <h3 className="text-xl font-bold text-gray-900">Co-Owner</h3>
                  <p className="mt-2 text-sm text-gray-600">
                    Partner in success, ensuring quality and customer satisfaction always.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Manager */}
            <motion.div variants={fadeInUp}>
              <Card className="overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-shadow">
                <div className="relative h-80 w-full overflow-hidden bg-gray-200">
                  <Image
                    src="/manager.jpeg"
                    alt="Manager"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-6 text-center">
                  <h3 className="text-xl font-bold text-gray-900">Manager</h3>
                  <p className="mt-2 text-sm text-gray-600">
                    Orchestrating operations with precision and dedication every single day.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="bg-gradient-to-r from-candy-green to-green-700 py-16 text-white"
      >
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">
            Ready to Taste the Sweetness?
          </h2>
          <p className="mb-8 text-lg text-green-100">
            Order now and get fresh sweets delivered to your doorstep!
          </p>
          <Link href="/shop">
            <Button size="lg" className="bg-candy-yellow text-candy-green text-lg font-bold hover:bg-candy-yellow/90">
              🍬 Shop Now
            </Button>
          </Link>
        </div>
      </motion.section>
    </div>
  );
}
