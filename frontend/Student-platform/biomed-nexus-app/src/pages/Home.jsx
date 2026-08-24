import React, { useState } from 'react';
import HeroSection from '../components/HomePage/HeroSection';
import SearchSection from '../components/HomePage/SearchSection';
import FeaturedCourses from '../components/HomePage/FeaturedCourses';
import WhyChooseUs from '../components/HomePage/WhyChooseUs';
import HowItWorks from '../components/HomePage/HowItWorks';
import Instructors from '../components/HomePage/Instructors';
import Testimonials from '../components/HomePage/Testimonials';
import StatsSection from '../components/HomePage/StatsSection';
import CTASection from '../components/HomePage/CTASection';
import FAQSection from '../components/HomePage/FAQSection';
import Footer from '../components/common/Footer';
import RevealOnScroll from '../components/common/RevealOnScroll';
import '../styles/Home.css';

const Home = () => {
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);

    return (
        <div className="home-page">
            <RevealOnScroll>
                <HeroSection />
            </RevealOnScroll>

            <RevealOnScroll delay="100">
                <SearchSection
                    selectedCategoryId={selectedCategoryId}
                    onSelectCategory={setSelectedCategoryId}
                />
            </RevealOnScroll>

            <div style={{ marginTop: '3rem' }}>
                <RevealOnScroll>
                    <FeaturedCourses categoryId={selectedCategoryId} />
                </RevealOnScroll>

                <RevealOnScroll>
                    <WhyChooseUs />
                </RevealOnScroll>

                <RevealOnScroll>
                    <HowItWorks />
                </RevealOnScroll>

                <RevealOnScroll>
                    <Instructors />
                </RevealOnScroll>

                <RevealOnScroll>
                    <Testimonials />
                </RevealOnScroll>

                <RevealOnScroll>
                    <StatsSection />
                </RevealOnScroll>

                <RevealOnScroll>
                    <CTASection />
                </RevealOnScroll>

                <RevealOnScroll>
                    <FAQSection />
                </RevealOnScroll>
            </div>
            <Footer />
        </div>
    );
};

export default Home;
