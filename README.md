# Job-Related Resume Generator

A modern, intelligent resume generator built with React, TypeScript, and Vite. This application helps you create job-tailored resumes by customizing your resume content based on specific job descriptions.

## ✨ Features

- **Job-Tailored Resumes**: Generate resumes customized for specific job postings
- **Modern UI**: Beautiful, responsive interface built with shadcn/ui components
- **TypeScript Support**: Type-safe development with full TypeScript support
- **Fast Development**: Lightning-fast build tool with Vite
- **Easy Component Management**: Modular UI components for easy customization

## 🛠️ Tech Stack

- **React 18+**: UI library
- **TypeScript**: Type-safe JavaScript
- **Vite**: Next-generation build tool
- **shadcn/ui**: High-quality React components
- **CSS**: Styling

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js**: v16 or higher ([Download](https://nodejs.org/))
- **npm** or **yarn**: Package manager

## 🚀 Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/roshaanmustafa1/job-related-resume-generator.git
cd job-related-resume-generator
```

### Step 2: Install Dependencies

```bash
npm install
```

Or if you're using yarn:

```bash
yarn install
```

### Step 3: Start the Development Server

```bash
npm run dev
```

Or with yarn:

```bash
yarn dev
```

The application will be available at `http://localhost:5173` in your browser.

## 💻 Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Lint code
npm run lint
```

## 🧩 Adding Components

To add new shadcn/ui components to your project:

```bash
npx shadcn@latest add button
```

This will place the UI components in the `src/components/ui` directory.

## 📦 Using Components

To use shadcn/ui components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button"

export default function App() {
  return <Button>Click me</Button>
}
```

## 📁 Project Structure

```
src/
├── components/
│   └── ui/              # shadcn/ui components
├── pages/
├── App.tsx
├── main.tsx
└── index.css
```

## 📝 Usage

1. Start the development server (`npm run dev`)
2. Open your browser to `http://localhost:5173`
3. Input your resume information
4. Paste the job description
5. Generate your customized resume
6. Download or copy your tailored resume

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙋 Support

If you encounter any issues or have questions, please open an issue on the [GitHub repository](https://github.com/roshaanmustafa1/job-related-resume-generator/issues).

---

**Happy Resume Building! 🚀**
