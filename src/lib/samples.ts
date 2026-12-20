export interface Sample {
  id: string;
  name: string;
  icon: string;
  prevName: string;
  newName: string;
  prev: string;
  next: string;
}

export const SAMPLES: Sample[] = [
  {
    id: 'electricity',
    name: 'Electricity bill',
    icon: 'Zap',
    prevName: 'Electricity Bill — March',
    newName: 'Electricity Bill — April',
    prev: `MERIDIAN POWER — MONTHLY STATEMENT
Account No: 88-2043-B   Bill date: 01 March 2025
Service address: 14 Rosewood Lane, Apt 3B

Billing period: 01 Feb 2025 to 28 Feb 2025
Units consumed: 320 kWh
Rate per kWh: $0.14
Fixed service charge: $12.00
Fuel surcharge: $6.40

Subtotal: $62.80
Taxes and levies (8%): $5.02
TOTAL AMOUNT DUE: $67.82
Due date: 25 March 2025

Late payment penalty: 2% of the outstanding balance.
Reconnection fee after disconnection: $30.00
Standard payment methods: bank transfer, debit card.
Customer service hours: Mon to Fri, 9am to 5pm.`,
    next: `MERIDIAN POWER — MONTHLY STATEMENT
Account No: 88-2043-B   Bill date: 01 April 2025
Service address: 14 Rosewood Lane, Apt 3B

Billing period: 01 Mar 2025 to 31 Mar 2025
Units consumed: 320 kWh
Rate per kWh: $0.17
Fixed service charge: $15.00
Fuel surcharge: $6.40

Subtotal: $75.80
Taxes and levies (8%): $6.06
TOTAL AMOUNT DUE: $81.86
Due date: 22 April 2025

Late payment penalty: 5% of the outstanding balance.
Reconnection fee after disconnection: $45.00
Standard payment methods: bank transfer only.
Customer service hours: Mon to Fri, 10am to 3pm.`,
  },
  {
    id: 'rental',
    name: 'Rental agreement',
    icon: 'Home',
    prevName: 'Rental Agreement — 2024',
    newName: 'Rental Agreement — 2025 (renewal)',
    prev: `RESIDENTIAL LEASE AGREEMENT
Tenant: J. Alvarez   Premises: Unit 12, 44 Harbour Road
Term: 12 months commencing 1 July 2024

1. RENT. Monthly rent is $1,450, payable on the 1st of each month.
2. SECURITY DEPOSIT. Tenant shall pay a deposit of $1,450, refundable within 30 days of move-out.
3. UTILITIES. Landlord shall pay for water and building maintenance. Tenant pays electricity and internet.
4. PETS. Pets are permitted with prior written consent.
5. TERMINATION. Either party may terminate the agreement with 60 days written notice.
6. RENT INCREASE. Rent increases are limited to one adjustment per year with 90 days notice.`,
    next: `RESIDENTIAL LEASE AGREEMENT
Tenant: J. Alvarez   Premises: Unit 12, 44 Harbour Road
Term: 12 months commencing 1 July 2025

1. RENT. Monthly rent is $1,625, payable on the 1st of each month.
2. SECURITY DEPOSIT. Tenant shall pay a deposit of $1,625, refundable within 60 days of move-out.
3. UTILITIES. Tenant shall pay for water, electricity, internet, and building maintenance.
4. PETS. Pets are not permitted.
5. TERMINATION. Either party may terminate the agreement with 90 days written notice.
6. RENT INCREASE. Rent may be adjusted at the landlord's discretion with 30 days notice.`,
  },
  {
    id: 'university',
    name: 'University notice',
    icon: 'GraduationCap',
    prevName: 'Exam Registration Notice — Draft',
    newName: 'Exam Registration Notice — Final',
    prev: `OFFICE OF THE REGISTRAR — END OF SEMESTER EXAMINATIONS

Examination registration opens: 10 November 2025
Examination registration closes: 28 November 2025
Late registration fee: $25.00
Examinations begin: 15 December 2025

Students must register for all units online through the student portal.
Minimum attendance required to sit examinations: 70%.
Results will be published on 20 January 2026.
Queries: registry@university.edu`,
    next: `OFFICE OF THE REGISTRAR — END OF SEMESTER EXAMINATIONS

Examination registration opens: 10 November 2025
Examination registration closes: 21 November 2025
Late registration fee: $60.00
Examinations begin: 8 December 2025

Students must register for all units online through the student portal.
Minimum attendance required to sit examinations: 80%.
Results will be published on 27 January 2026.
Queries: registry@university.edu
A cleared student services fee of $40.00 is required before results are released.`,
  },
  {
    id: 'refund',
    name: 'Refund policy',
    icon: 'Receipt',
    prevName: 'Refund Policy — v3',
    newName: 'Refund Policy — v4',
    prev: `RETURNS AND REFUND POLICY

1. Eligibility. Items may be returned within 30 days of delivery in original, unopened condition.
2. Refund method. Approved refunds are issued to the original payment method within 10 business days.
3. Return shipping. The company shall pay return shipping for all domestic returns.
4. Restocking fee. No restocking fee applies to standard items.
5. Digital products. Digital products are refundable within 14 days if less than 20% has been downloaded or accessed.
6. Exchanges. Customers may request one free exchange per order.`,
    next: `RETURNS AND REFUND POLICY

1. Eligibility. Items may be returned within 14 days of delivery in original, unopened condition.
2. Refund method. Approved refunds are issued as store credit within 21 business days.
3. Return shipping. The customer shall pay return shipping for all returns.
4. Restocking fee. A restocking fee of 15% applies to all returned items.
5. Digital products. Digital products are not refundable.
6. Exchanges. Exchanges are subject to availability and a $9.99 processing fee.`,
  },
  {
    id: 'quotation',
    name: 'Business quotation',
    icon: 'FileText',
    prevName: 'Quotation — Revision 1',
    newName: 'Quotation — Revision 2',
    prev: `PROJECT QUOTATION — WEBSITE REDESIGN
Prepared for: Northwind Cafe   Quote valid until: 30 June 2025

Scope of work: Design and build a 5-page responsive website.
Timeline: 6 weeks from project start.
Payment terms: 50% deposit, 50% on delivery.
Revisions included: 3 rounds of design revisions.
Support: 60 days of post-launch support included.
Content entry: The vendor shall enter all provided content.
Total: $4,800`,
    next: `PROJECT QUOTATION — WEBSITE REDESIGN
Prepared for: Northwind Cafe   Quote valid until: 20 June 2025

Scope of work: Design and build a 8-page responsive website, including a booking module.
Timeline: 9 weeks from project start.
Payment terms: 40% deposit, 30% at design approval, 30% on delivery.
Revisions included: 2 rounds of design revisions.
Support: 30 days of post-launch support included.
Content entry: The client shall enter all provided content.
Hosting setup fee: $250.
Total: $5,950`,
  },
];
