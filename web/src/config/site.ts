export const siteConfig = {
  name: 'Electromate',
  tagline: 'We Make Life Happier.',
  url: 'https://electromate.in',
  currency: 'INR',
  locale: 'en-US',
  contact: {
    email: 'hello@electromate.in',
    phone: '+91 00000 00000',
    address: 'Address placeholder, India',
  },
  socialLinks: [
    { label: 'Facebook', href: '#' },
    { label: 'Instagram', href: '#' },
    { label: 'X', href: '#' },
    { label: 'YouTube', href: '#' },
  ],
  navigation: [
    { label: 'Home', href: '#home' },
    { label: 'Products', href: '#products' },
    { label: 'Categories', href: '#categories' },
    { label: 'About Us', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ],
} as const;
