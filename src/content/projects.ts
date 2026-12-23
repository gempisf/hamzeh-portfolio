export interface Screenshot {
  src: string
  alt: string
  width: number
  height: number
  title: string
  caption: string
}

export interface Project {
  slug: string
  title: string
  category: string
  status: string
  demoUrl?: string
  published: boolean
  summary: string
  technologies: string[]
  preview?: Screenshot
  sharePreview?: boolean
  sections: {
    heading: string
    paragraphs: string[]
    gallery?: { label: string; steps: Screenshot[] }
    flow?: string[]
  }[]
}

function wmsScreen(file: string, title: string, alt: string, caption: string): Screenshot {
  return { src: `images/wms/${file}.webp`, width: 1500, height: 940, title, alt, caption }
}

const warehouse: Project = {
  slug: 'warehouse-management-system',
  title: 'Warehouse Management System',
  category: 'Business software / Backend development',
  status: 'Demo',
  published: true,
  summary:
    'A system for tracking IT equipment from purchase requests through receiving, inventory and order fulfillment.',
  technologies: [
    'Node.js',
    'Express',
    'PostgreSQL',
    'Prisma',
    'React',
    'TypeScript',
    'Tailwind CSS',
  ],
  preview: wmsScreen(
    'dashboard',
    'Dashboard',
    'Warehouse dashboard showing inbound and outbound queues, inventory totals and low-stock alerts.',
    'The dashboard covers all products. The demo uses synthetic data, including simulated receiving and shipping history.',
  ),
  sections: [
    {
      heading: 'When does stock count?',
      paragraphs: [
        'A purchase order says what the buyer expects. A receipt records what arrived. The warehouse needs to check the delivery before anyone can promise those units to a customer.',
      ],
    },
    {
      heading: 'My contribution',
      paragraphs: [
        'I discussed purchasing and receiving with the client. We clarified how the warehouse identifies equipment. An internal SKU identifies a catalog entry, a manufacturer part number identifies the model and a serial number identifies one physical unit.',
        'I also gathered the requirements for printing purchase orders on A4 paper and deployed the demo on Render.',
      ],
    },
    {
      heading: 'From receiving to fulfillment',
      paragraphs: [
        'In the sample receipt, all 30 laptops on the purchase order arrived. Two were damaged, leaving 28 eligible for approval. The receipt is still pending verification. Only after approval can those 28 laptops enter stock.',
      ],
      gallery: {
        label: 'Demo data',
        steps: [
          wmsScreen(
            'receiving',
            'Receiving',
            'Receiving queue with draft, in-progress, pending verification and accepted receipts.',
            'Find the receipt awaiting verification in the delivery queue.',
          ),
          wmsScreen(
            'receipt',
            'Receipt',
            'Pending receipt for 30 laptops with 2 damaged, none missing and 28 eligible for stock approval.',
            'The “Accepted” column shows 28 units still awaiting approval.',
          ),
          wmsScreen(
            'inventory',
            'Inventory',
            'Stock table showing stored, reserved and available units, with low-stock and out-of-stock alerts.',
            'Six headsets are in storage. Five are reserved, leaving one available.',
          ),
          wmsScreen(
            'orders',
            'Orders',
            'Customer orders with priorities, due dates and stages from new to delivered.',
            'Compare order priorities and check which orders have shipped.',
          ),
        ],
      },
    },
    {
      heading: 'Receipt approval and audit trail',
      flow: ['React', 'Express REST API', 'Prisma', 'PostgreSQL'],
      paragraphs: [
        'The React client sends requests to an Express REST API. The API authenticates users through sessions and checks their role permissions. It uses Prisma to read and write records in PostgreSQL.',
        'A setting lets the warehouse require a second person to approve each delivery. With that setting on, the person who records a receipt can’t approve it.',
        'When someone accepts a receipt, the application locks that receipt inside a database transaction, checks that it’s still pending verification and records the approval in the audit log. If two people try to approve it at once, the second request waits and checks the updated status. That helps prevent counting the same delivery twice.',
      ],
    },
  ],
}

function housingScreen(file: string, title: string, alt: string, caption: string): Screenshot {
  const mobile = file === 'mobile-detail'
  return {
    src: `images/housing/${file}.webp`,
    width: mobile ? 390 : 1500,
    height: mobile ? 844 : 940,
    title,
    alt,
    caption,
  }
}

const housing: Project = {
  slug: 'housing-cooperative',
  title: 'Housing Cooperative Website',
  category: 'Frontend Development',
  status: 'Live Demo',
  demoUrl: 'https://housing-cooperative.pages.dev',
  published: true,
  summary:
    'An Arabic site for comparing residential projects, estimating monthly installments and checking membership requirements.',
  technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'React Router', 'CSS animations'],
  sharePreview: true,
  preview: housingScreen(
    'home',
    'Homepage',
    'Arabic homepage with links to the project catalog and membership requirements beside a residential street scene.',
    'Visitors can check how to join before browsing the featured projects.',
  ),
  sections: [
    {
      heading: 'Finding a home',
      paragraphs: [
        'I put the location, construction progress and number of available units on each card so visitors can compare projects without opening every listing.',
        'Visitors can search by project or neighborhood and filter by area, housing type and status. The search ignores Arabic diacritics and handles common spelling variations.',
      ],
      gallery: {
        label: 'Illustrative data',
        steps: [
          housingScreen(
            'projects',
            'Project catalog',
            'Arabic search field and filters above a grid of apartments and villas.',
            'Narrow the list to projects in a specific area that are open for registration.',
          ),
          housingScreen(
            'project-details',
            'Project details',
            'Al Waha courtyard with a sidebar showing 68% completion and 41 available units.',
            'Open Al Waha to see the gallery, unit sizes and availability.',
          ),
          housingScreen(
            'installments',
            'Installment calculator',
            'A price slider and three payment plans with the 96-month plan selected.',
            'Choose a price and a plan to see the down payment and monthly installment.',
          ),
          housingScreen(
            'mobile-detail',
            'Mobile view',
            'Al Waha on a phone with a compact menu, a courtyard image and three thumbnails.',
            'On a phone, the project facts sit below the gallery.',
          ),
        ],
      },
    },
    {
      heading: 'Reading right to left',
      paragraphs: [
        'I set the document direction to RTL so navigation starts on the right. Progress bars fill from the right, too. Prices and phone numbers still read from left to right.',
        'On smaller screens, the catalog switches to a single column. I used React Router to give each project its own URL so visitors can share a listing or return to it later.',
      ],
    },
    {
      heading: 'Estimating the monthly cost',
      paragraphs: [
        'Each plan pairs a down payment with a repayment period. In the example above, a 25% down payment on a unit priced at 700,000 Syrian pounds leaves 525,000 to pay over 96 months. The calculator updates the estimate as the visitor changes the price or plan.',
      ],
    },
    {
      heading: 'Form validation',
      paragraphs: [
        'The membership and contact forms check required fields, email addresses and phone numbers in the browser. Visitors can enter phone numbers with Arabic or Western digits. Errors appear next to the relevant field.',
        'This frontend demo uses sample listings and prices. Neither form sends or stores submissions.',
      ],
    },
  ],
}

const sillage: Project = {
  slug: 'sillage-perfume-store',
  title: 'Sillage — Perfume Store',
  category: 'E-commerce / Frontend Development',
  status: 'Live Demo',
  demoUrl: 'https://sillage-perfumes-e9d.pages.dev',
  published: true,
  summary:
    'A bilingual perfume store with size-based pricing, a shopping bag, checkout, order tracking and a merchant dashboard.',
  technologies: ['React', 'TypeScript', 'Tailwind CSS', 'React Router', 'Zod', 'Motion'],
  sharePreview: true,
  preview: {
    src: 'images/sillage/product.webp',
    width: 1440,
    height: 970,
    title: 'Product page',
    alt: 'Fig Shade perfume bottle beside size options, price and add-to-bag button.',
    caption: 'Choose a bottle size to see its price and availability.',
  },
  sections: [
    {
      heading: 'Shopping in two languages',
      paragraphs: [
        'I wanted to make a perfume shop that works in Arabic and English, without treating Arabic as an afterthought. The layout changes direction with the language, while prices and product sizes stay easy to read.',
        'Visitors can search by fragrance or scent note, filter the catalog and select a bottle size. Each size has its own price and stock level.',
      ],
      gallery: {
        label: 'Demo catalog',
        steps: [
          {
            src: 'images/sillage/catalog.webp',
            width: 1440,
            height: 970,
            title: 'Catalog and filters',
            alt: 'English catalog with fragrance family dropdown, price filters and perfume cards.',
            caption:
              'Search by fragrance name or narrow the catalog by scent family, collection and price.',
          },
          {
            src: 'images/sillage/mobile.webp',
            width: 390,
            height: 626,
            title: 'Arabic mobile homepage',
            alt: 'Arabic mobile homepage with a large amber perfume photograph and shopping button.',
            caption:
              'The homepage campaign changes automatically; the layout adapts to smaller screens.',
          },
        ],
      },
    },
    {
      heading: 'From bag to order',
      paragraphs: [
        'The checkout checks the customer fields and available stock before creating a local order. The confirmation shows a reference and prepares a WhatsApp message for the customer to review.',
        'A merchant can open the dashboard to change prices, edit product sizes and update the order status. The demo reserves stock when an order is placed and releases it when an order is cancelled.',
      ],
      gallery: {
        label: 'Merchant demo',
        steps: [
          {
            src: 'images/sillage/admin.webp',
            width: 390,
            height: 844,
            title: 'Mobile merchant dashboard',
            alt: 'Arabic merchant dashboard showing tabs and a list of perfume products with edit and archive links.',
            caption: 'Edit the sample catalog, sizes and stock on a phone.',
          },
        ],
      },
    },
    {
      heading: 'What the demo does not do',
      paragraphs: [
        'The catalog, orders and settings are stored in the browser. There is no server database, merchant login, real payment processing or automatic WhatsApp delivery. Use sample information when trying checkout.',
        'For a real shop, I would move orders and inventory to an authenticated API and database so customers and staff can work from different devices.',
      ],
    },
  ],
}

export const projectCatalog = [warehouse, housing, sillage]
export const projects = projectCatalog.filter((project) => project.published)

export const projectPath = (project: Project) => `work/${project.slug}/`
