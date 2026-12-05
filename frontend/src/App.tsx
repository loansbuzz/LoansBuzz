import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Loans } from './pages/Loans';
import { DSA } from './pages/DSA';
import { Insurance } from './pages/Insurance';
import { CreditCards } from './pages/CreditCards';
import { MutualFunds } from './pages/MutualFunds';
import { BecomePartner } from './pages/BecomePartner';
import { CheckCIBIL } from './pages/CheckCIBIL';
import { Contact } from './pages/Contact';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { Grievance } from './pages/Grievance';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import ScrollingNotice from './pages/ScrollingNotice';
import { EMICalculator } from './pages/EMICalculator';
import { MyReports } from './pages/MyReports';

function App() {
  return (
    <Router>
      {/* 🔹 FIXED VERTICAL INFO BOX (GLOBAL) */}

      <div className="flex flex-col min-h-screen">
        <Navbar />
        <ScrollingNotice />

        <main className="flex-1 pt-[110px]">

          <Routes>
            <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/about" element={<About />} />
            <Route path="/loans" element={<Loans />} />
            <Route path="/loans/:type" element={<Loans />} />
            <Route path="/dsa" element={<DSA />} />
            <Route path="/insurance" element={<Insurance />} />
            <Route path="/credit-cards" element={<CreditCards />} />
            <Route path="/mutual-funds" element={<MutualFunds />} />
            <Route path="/become-partner" element={<BecomePartner />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path ="/my-reports" element={
              <ProtectedRoute>
                <MyReports />
              </ProtectedRoute>
            } />
            <Route
              path="/check-cibil"
              element={
                <ProtectedRoute>
                  <CheckCIBIL />
                </ProtectedRoute>
              }
            />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/grievance" element={<Grievance />} />
            <Route path="emi-calculator" element={<EMICalculator />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
