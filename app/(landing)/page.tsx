import Hero from '@/components/landing-page/Hero'
import Navbar from '@/components/landing-page/Navbar'
import Footer from '@/components/landing-page/Footer'
import Features from '@/components/landing-page/Features'
import LandingSections from '@/components/landing-page/Landing'

const LandingPage = () => {
    return (
        <main>
            <Navbar />
            <Hero />
            <Features />
            <LandingSections />
            <Footer />
        </main>
    )
}

export default LandingPage