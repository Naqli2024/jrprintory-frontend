import React from 'react'
import Header from '../components/Header'
import { Route, Routes, useLocation } from 'react-router-dom'
import PrintoryMain from '../pages/Dashboard/PrintoryMain'
import JobOrders from '../pages/Production/Job/JobOrders'
import Purchase from '../pages/Production/Purchase/Purchase'
import POS from '../pages/Counter/POS/POS'
import Invoices from '../pages/Counter/Invoices/Invoices'
import ProductStock from '../pages/Counter/Products/ProductStock'
import Quotes from '../pages/Counter/Quotes/Quotes'
import Payments from '../pages/Counter/Payments/Payments'
import CreditNotes from '../pages/Counter/Credit/CreditNotes'
import Challans from '../pages/Counter/Challans/Challans'
import Expenses from '../pages/Counter/Expenses/Expenses'
import Ledger from '../pages/Counter/Ledger/Ledger'
import JobProfit from '../pages/Counter/JobProfit/JobProfit'
import AgeingGst from '../pages/Counter/AgeingGst/AgeingGst'
import Customers from '../pages/Backoffice/Customers/Customers'
import Vendors from '../pages/Backoffice/Vendors/Vendors'
import Settings from '../pages/Backoffice/Settings/Settings'
import CommCentre from '../pages/Backoffice/Communication/CommCentre'
import Reports from '../pages/Admin/Reports/Reports'
import SalesIQ from '../pages/Admin/SalesIQ/SalesIQ'
import BusinessFlow from '../pages/Admin/Business/BusinessFlow'
import LoginPage from '../pages/Auth/LoginPage'

const AppRoutes = () => {
  const location=useLocation();
  const hideHeader=location.pathname==="/"
  return (
    <>
      {!hideHeader && <Header />}
      <Routes>
        <Route path='/' element={<LoginPage/>}/>
        <Route path='/counter' element={<PrintoryMain />}>
          <Route path='pos' element={<POS />} />
          <Route path='invoices' element={<Invoices />} />
          <Route path='products-stock' element={<ProductStock />} />
          <Route path='quotes' element={<Quotes />} />
          <Route path='payments' element={<Payments />} />
          <Route path='credit-notes' element={<CreditNotes />} />
          <Route path='challans' element={<Challans />} />
          <Route path='expenses' element={<Expenses />} />
          <Route path='ledger' element={<Ledger />} />
          <Route path='job-profit' element={<JobProfit />} />
          <Route path='ageing-gst' element={<AgeingGst />} />
        </Route>

        <Route path='/production' element={<PrintoryMain />}>
          <Route path='job-orders' element={<JobOrders />} />
          <Route path='purchase' element={<Purchase />} />
        </Route>

        <Route path='/admin' element={<PrintoryMain />}>
          <Route path='sales-iq' element={<SalesIQ />} />
           <Route path='business-flow' element={<BusinessFlow />} />
          <Route path='reports' element={<Reports />} />
        </Route>

        <Route path='/back-office' element={<PrintoryMain />}>
          <Route path='customers' element={<Customers />} />
          <Route path='vendors' element={<Vendors />} />
          <Route path='comm-centre' element={<CommCentre />} />
          {/* <Route path='settings' element={<Settings />} /> */}
        </Route>
         <Route path='/settings' element={<Settings />} />
      </Routes>
    </>
  )
}

export default AppRoutes
