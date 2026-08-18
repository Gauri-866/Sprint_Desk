# Project Bolt

A modern web application built with Vite and Supabase.

## Overview

This project is a full-stack application that uses:
- **Vite** - Fast frontend build tool and development server
- **Supabase** - Open-source Firebase alternative for backend services

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v16 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd project
```

2. Install dependencies:
```bash
npm install
```

3. Environment configuration is already set up in `.env` with your Supabase credentials.

## Available Scripts

### Development Server
Start the development server:
```bash
npm run dev
```
The application will be available at `http://localhost:5173`

### Build
Build for production:
```bash
npm run build
```

### Preview
Preview the production build locally:
```bash
npm run preview
```

## Environment Variables

The `.env` file contains your Supabase configuration:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous API key

**Note:** Never commit sensitive credentials to version control.

## Project Structure

```
project/
├── src/              # Source files
├── public/           # Static assets
├── .env              # Environment variables
├── vite.config.js    # Vite configuration
└── package.json      # Dependencies and scripts
```

## Technologies

- **Frontend Framework:** Vite
- **Backend:** Supabase (PostgreSQL, Authentication, Real-time)
- **Package Manager:** npm

## Contributing

Contributions are welcome! Please follow these steps:
1. Create a feature branch
2. Commit your changes
3. Push to the branch
4. Open a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue in the repository.