
import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Globe, 
  DollarSign, 
  BarChart3, 
  Shield, 
  Zap,
  Play,
  Users,
  Star,
  CheckCircle
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AnimatedCard from '../components/AnimatedCard';
import { SiteNoticePopup } from '@/components/SiteNoticePopup';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DspLogo } from '@/components/brand/DspLogos';

const Index = () => {
  const features = [
    {
      icon: <Globe className="w-6 h-6" />,
      title: "Global Music Distribution",
      description: "Deliver your approved releases to 150+ digital streaming platforms and stores worldwide, including Spotify, Apple Music and YouTube Music."
    },
    {
      icon: <DollarSign className="w-6 h-6" />,
      title: "Keep 100% of Your Royalties",
      description: "Keep 100% of the royalties reported to your account. Your distribution plan and applicable fees are shown transparently before checkout."
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Royalty Reporting & Analytics",
      description: "Review reported streams, monthly trends, top tracks and best-performing releases using statements received and processed by our team."
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Release Review & Metadata Checks",
      description: "Our distribution team reviews metadata, artwork, audio quality, explicit-content details and rights information before delivery."
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Worldwide Store Delivery",
      description: "Approved releases are delivered through our distribution partners to digital streaming platforms and stores in your selected territories."
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Artist & Label Management",
      description: "Manage multiple artist accounts, invite team members and organize label workflows with role-based access."
    }
  ];

  const platforms = [
    "Spotify", "Apple Music", "YouTube Music", "Amazon Music", "Deezer", "Tidal",
    "Pandora", "SoundCloud", "Shazam", "TikTok", "Instagram", "Facebook"
  ];

  const testimonials = [
    {
      name: "HEERA YGL",
      role: "Independent Artist",
      content: "MALPINOHdistro made it incredibly easy to get my music everywhere. The analytics help me understand my audience better.",
      rating: 5
    },
    {
      name: "KING ADETAYO",
      role: "Record Label Owner",
      content: "The team collaboration features are game-changing. We can manage multiple artists efficiently with role-based access.",
      rating: 5
    },
    {
      name: "LIOLIZZY",
      role: "Independent Artist",
      content: "Fast distribution and excellent customer support. My tracks were live on all platforms within hours.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <Navbar />
      <SiteNoticePopup />

      <main>
      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column */}
            <div className="space-y-8 animate-fadeIn">
              <div className="space-y-4">
                <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
                  <Star className="w-4 h-4 mr-2 fill-current" />
                  For independent artists and record labels
                </div>
                
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold leading-tight">
                  Global Music Distribution
                  <span className="block text-gradient">for Artists & Labels</span>
                </h1>
                
                <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl leading-relaxed">
                  Release your music worldwide through one artist-focused platform. MALPINOHdistro helps independent artists and record labels prepare releases, deliver them to digital stores and track reported royalties.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="text-lg px-8 py-6 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 animate-glow"
                  asChild
                >
                  <Link to="/auth">
                    Start Distributing
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="text-lg px-8 py-6 border-2"
                  asChild
                >
                  <Link to="/pricing">
                    <Play className="mr-2 w-5 h-5" />
                    See Pricing
                  </Link>
                </Button>
                <Button size="lg" variant="ghost" className="text-lg px-6 py-6" asChild>
                  <Link to="/download-app">
                    Download Android App
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>

              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Worldwide store delivery
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Royalty reporting
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Artist and label tools
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="relative animate-float">
              <div className="glass-card p-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple-500/10 to-blue-500/20" />
                <div className="relative z-10">
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    {platforms.slice(0, 6).map((platform, index) => (
                      <div key={platform} className="text-center p-3 rounded-lg bg-white/20 backdrop-blur-sm">
                        <DspLogo name={platform} size={24} className="mx-auto mb-2" />
                        <div className="text-xs font-medium">{platform}</div>
                      </div>
                    ))}
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary mb-1">150+</div>
                    <div className="text-sm text-muted-foreground">Streaming Platforms</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Everything You Need to <span className="text-gradient">Succeed</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Our comprehensive platform provides all the tools and features you need 
              to distribute, promote, and monetize your music effectively.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <AnimatedCard key={feature.title} delay={index * 100}>
                <Card className="glass-card h-full group hover:scale-105 transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-primary to-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                      {React.cloneElement(feature.icon, { className: "w-6 h-6 text-white" })}
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              </AnimatedCard>
            ))}
          </div>
        </div>
      </section>

      {/* Platforms Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Available on <span className="text-gradient">All Major Platforms</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-12 max-w-3xl mx-auto">
            Deliver approved music to 150+ digital streaming platforms and stores, with store selection and territories managed for each release.
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {platforms.map((platform, index) => (
              <AnimatedCard key={platform} delay={index * 50}>
                <div className="glass-card p-6 text-center group hover:scale-105 transition-all duration-300">
                  <DspLogo name={platform} size={32} className="mx-auto mb-3 group-hover:scale-110 transition-transform duration-300" />
                  <div className="font-medium text-sm">{platform}</div>
                </div>
              </AnimatedCard>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Artist and Label <span className="text-gradient">Stories</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Hear from independent artists and label teams who have used MALPINOHdistro.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <AnimatedCard key={testimonial.name} delay={index * 100}>
                <Card className="glass-card h-full">
                  <CardContent className="p-6">
                    <div className="flex items-center mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-current text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                      "{testimonial.content}"
                    </p>
                    <div>
                      <div className="font-semibold">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </CardContent>
                </Card>
              </AnimatedCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <AnimatedCard>
            <div className="glass-card p-12 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-purple-500/10 to-blue-500/10" />
              <div className="relative z-10">
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                  Ready to Share Your Music with the World?
                </h2>
                <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                  Join MALPINOHdistro to prepare your next release for worldwide delivery, manage your catalogue and follow royalty reporting in one place.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button 
                    size="lg" 
                    className="text-lg px-8 py-6 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
                    asChild
                  >
                    <Link to="/auth">
                      Get Started Free
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Link>
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="text-lg px-8 py-6 border-2"
                    asChild
                  >
                    <Link to="/contact">
                      Contact Sales
                    </Link>
                  </Button>
                </div>
                <nav aria-label="Explore MALPINOHdistro" className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
                  <Link to="/distribution" className="text-muted-foreground hover:text-primary transition-colors">How music distribution works</Link>
                  <Link to="/services" className="text-muted-foreground hover:text-primary transition-colors">Our distribution services</Link>
                  <Link to="/artists" className="text-muted-foreground hover:text-primary transition-colors">Tools for artists</Link>
                  <Link to="/labels" className="text-muted-foreground hover:text-primary transition-colors">Distribution for record labels</Link>
                  <Link to="/pricing" className="text-muted-foreground hover:text-primary transition-colors">Distribution pricing</Link>
                  <Link to="/blog" className="text-muted-foreground hover:text-primary transition-colors">Music distribution blog</Link>
                  <Link to="/about" className="text-muted-foreground hover:text-primary transition-colors">About our company</Link>
                </nav>
              </div>
            </div>
          </AnimatedCard>
        </div>
      </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
