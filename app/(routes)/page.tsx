import BuildTrust from '@/components/custom-ui/build-trust'
import { CirclesIntro } from '@/components/custom-ui/circles-intro'
import { LastHomeAd } from '@/components/custom-ui/last-home-ad'
import { TopVendors } from '@/components/custom-ui/top-vendors'
import { WhyUsSection } from '@/components/custom-ui/why-us-section'
import HeroSection from '@/components/custom-ui/hero'
import React from 'react'
import { TopContents } from '@/components/custom-ui/top-contents'

const HomePage = () => {
  return (
    <>
      <main className='z-10 relative h-full overflow-x-hidden pt-18 bg-[#ebebeb]'>
        <HeroSection />
        <CirclesIntro />
        <WhyUsSection />
        <BuildTrust />
        <TopContents />
        <TopVendors />
        <LastHomeAd />
      </main>
    </>
  )
}

export default HomePage
