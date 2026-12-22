export const profile = {
  name: 'Hamzeh Alzerky',
  location: 'Damascus, Syria',
  coordinates: '33.51° N, 36.29° E',
  role: 'Freelance Backend Developer',
  availability: 'Available for freelance projects',
  introduction: 'I build custom web applications, internal tools and APIs for businesses.',
  about: [
    'I’m a backend developer based in Damascus. You can hire me to build a web app from scratch or add a feature to an existing one.',
    'I design databases in PostgreSQL and build REST APIs with Node.js. I pay close attention to who can access each record and what happens when two people update it at once.',
    'I work directly with you to define how the app should work. I can also build the interface in React and handle deployment.',
  ],
  skills: [
    ['Languages', 'JavaScript, TypeScript, SQL, C++'],
    ['Backend', 'Node.js, Express, REST APIs'],
    ['Databases', 'PostgreSQL, Prisma'],
    ['Frontend', 'React, HTML, CSS, Tailwind CSS'],
    ['Tools', 'Git, GitHub, Render'],
  ],
  contact: 'Email me a few lines about what you’re building and where you need help.',
  email: 'hamzehalzerky@gmail.com',
  links: {
    LinkedIn: 'https://www.linkedin.com/in/hamzeh-alzerky/',
    GitHub: 'https://github.com/gempisf',
  },
  resume: 'resume/Hamzeh-Alzerky-CV.pdf',
} as const
