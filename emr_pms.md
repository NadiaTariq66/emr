# EMR-PMS (Practice Management System) - Technical Overview

## 1. Executive Summary

EMR-PMS is a comprehensive, enterprise-grade Practice Management System (PMS) designed for healthcare billing, claims, and revenue cycle management. Built on Angular 6, it powers critical operations for Ethizo and external healthcare teams. The platform integrates advanced payment processing, and robust reporting, supporting over 920 TypeScript files and 164,000+ lines of code.

## 2. Application Architecture & Modules

### Project Structure
├── src/app/
│   ├── Billing/ - Billing modules
│   │   ├── Charges/ - Charge creation and management
│   │   ├── Electronic-Claims/ - EDI claim submission
│   │   ├── ERA/ - Electronic Remittance Advice processing
│   │   ├── Patient-Payments/ - Payment processing
│   │   ├── Patient-Statement/ - Statement generation
│   │   ├── eSuperBills/ - Electronic superbill management
│   │   ├── Financial-Summary/ - Revenue reporting
│   │   ├── Hold-Claims/ - Claims workflow management
│   │   ├── Denied/ - Denial management
│   │   ├── Accepted-Claims/ - Successfully processed claims tracking
│   │   ├── Rejected-Claims/ - Technical rejection handling
│   │   ├── Paper-Claims/ - Paper claim generation and printing
│   │   ├── Rebill-Required-Claims/ - Rebilling workflow automation
│   │   ├── Missing-Responses-Claims/ - Claim status tracking
│   │   ├── Bulk-charges-eSuperbills/ - Bulk billing operations
│   │   ├── Payment-Batches/ - Batch payment processing
│   │   ├── Patient-Ledger/ - Patient account management
│   │   ├── View-Fee-Schedule/ - Fee schedule management
│   │   ├── FollowUp/ - Accounts receivable follow-up
│   │   ├── Encounters/ - Clinical encounter billing
│   │   ├── Uncharged-Appointments/ - Missing charge identification
│   │   ├── Documents/ - Billing document management
│   │   ├── note/ - Billing notes and comments
│   │   ├── over-payment-claims-listing/ - Overpayment claims management
│   │   ├── Payment-Overdue-Claims/ - Overdue payment claims tracking
│   │   ├── Submitted-Log-Claim/ - Submitted claims logging
│   ├── application-settings/ - Application Settings modules
│   │   ├── Payment-Setup/ - Payment gateway configuration
│   │   ├── Insurance-Setup/ - Insurance plan management
│   │   ├── Clearing-House/ - EDI clearinghouse setup
│   │   ├── Code-Setup/ - Medical coding configuration
│   │   ├── UB-04-Setup/ - Institutional billing forms
│   │   ├── X12-Setup/ - EDI transaction setup
│   │   ├── Application-Setup/ - Core application configuration
│   │   ├── Profile/ - Practice and provider profile management
│   │   ├── File-Maintainance/ - System maintenance utilities
│   │   ├── Fee-Schedule/ - CPT code pricing and RVU management
│   │   ├── Adjustment-Codes/ - Payment adjustment reason codes
│   │   ├── Ledger-Accounts/ - Chart of accounts management
│   ├── batches/ - Batches modules
│   │   ├── era/ - ERA batch processing
│   │   ├── clearing-house/ - Clearinghouse batches
│   │   ├── provider-payment/ - Provider payment batches
│   │   ├── claim-search/ - Automated claim status inquiry
│   │   ├── patients-eligibility/ - Real-time eligibility verification
│   │   ├── patients-insurance-coverage/ - Coverage verification batches
│   │   ├── patients-insurances/ - Insurance information updates
│   │   ├── referral/ - Referral authorization management
│   ├── patient/ - Patient modules
│   │   ├── demographics/ - Patient demographic management
│   │   ├── insurance/ - Patient insurance information
│   │   ├── eligibility/ - Eligibility verification
│   │   ├── ledger/ - Patient account ledger
│   │   ├── statements/ - Patient statement generation
│   │   ├── notes/ - Patient notes and clinical comments
│   │   ├── admission-discharge/ - Admission and discharge tracking
│   │   ├── bulk-payments/ - Bulk patient payment processing
│   ├── reports/ - Reporting modules
│   │   ├── patient-reports/ - Patient financial, demographic, and activity reports
│   │   │     • Patient Aging Report
│   │   │     • Patient Payments Report
│   │   │     • Copay Report
│   │   │     • Demographics Report
│   │   │     • Patient Adjustments Report
│   │   │     • Transaction Report
│   │   │     • Daily Collection Report
│   │   │     • Patient Active Admission Report
│   │   ├── ar-reports/ - Accounts receivable, aging, and claim analysis reports
│   │   │     • Plan Aging Report
│   │   │     • AR Analysis Report
│   │   │     • CPT Analysis Report
│   │   │     • Claim Level Aging Report
│   │   │     • Procedure Level Aging Report
│   │   │     • Aging By CPT Codes Report
│   │   │     • Aging By DOS Report
│   │   ├── charges-reports/ - Charge-level, verification, and summary reports
│   │   │     • Daily Charges Report
│   │   │     • Charges Verification Report
│   │   │     • Practice Summary Report
│   │   │     • Charges Count By Financial Class Report
│   │   │     • User Activity Report
│   │   │     • FPAR Financial Report
│   │   ├── insurance-reports/ - Insurance payment, check summary, and provider revenue reports
│   │   │     • Check Summary Report
│   │   │     • Insurance Payments Report
│   │   │     • Revenue By Provider Report
│   │   │     • Consolidated Billing Report
│   │   │     • CCM Consolidated Report
│   │   │     • Total Adjustment Report
│   │   ├── financial-class-reports/ - Financial class-based revenue, aging, and collection reports
│   │   │     • Revenue By FC Report
│   │   │     • Aging By FC Report
│   │   │     • Net Collection By FC Report
│   │   │     • Charges Count By FC Report
│   │   ├── claim-submission-reports/ - Claim submission and summary reports
│   │   │     • Claim Summary Report
│   └── shared/ (Common components and services)

### Key Functional Modules

- **Billing**: 
  - Electronic Claims: EDI 837 generation, electronic submission, real-time status tracking, and claim scrubber error management (automated validation and error reporting for claim data integrity).
  - Paper Claims: Generation and printing of CMS-1500/UB-04 forms.
  - ERA (Electronic Remittance Advice): Automated remittance processing, payment posting, reconciliation, and denial management.
  - Charge Management: Professional,Dental, and institutional charge entry, bulk charge import, charge edits, and audit trails.
  - Denial/Rejection Workflows: Automated identification, tracking, and appeal management for denied/rejected claims, including technical and payer-specific errors.
  - Patient Payments: Comprehensive payment management including online payment processing (credit/debit cards, ACH), void and refund capabilities, transaction history tracking, advance payment and copayment handling, overpayment management, and batch payment posting. Supports secure payment gateway integration, real-time transaction monitoring, and automated reconciliation for patient accounts.
  - Statements: Patient statement generation, delivery, and print-optimized layouts.
  - Superbills: Electronic superbill workflow, bulk superbill operations, and encounter-based billing.
  - Financial Summary: Revenue analytics, AR aging, and practice/provider-level financial reporting.
  - Fee Schedules: CPT/HCPCS code pricing, RVU management, and payer contract setup.
  - AR Follow-up: Automated follow-up workflows for outstanding claims and accounts receivable.
  - Encounters: Clinical encounter billing, charge capture, and integration with EHR.
  - Documents: Billing document management, secure uploads, and digital signatures.
  - Claim Scrubber Error Management: Integrated claim scrubber validates claims for compliance, missing data, and payer-specific rules. Errors are flagged for correction before submission, reducing rejections and denials.

- **Application Settings**:
  - Payment Gateway Setup: Merchant account configuration, sandbox/live mode, and payment method management.
  - Insurance Setup: Payer configuration, contract management, and plan setup.
  - Clearinghouse Setup: EDI clearinghouse integration, X12 transaction setup, and batch configuration.
  - Code Setup: ICD-10, CPT, HCPCS code management, custom code lists, and code mapping.
  - UB-04 Setup: Institutional billing form configuration and field mapping.
  - X12 Setup: HIPAA EDI transaction configuration and compliance settings.
  - Profile: Practice/provider profile management, NPI/Tax ID setup.
  - File Maintenance: System utilities for data import/export, backups, and maintenance tasks.
  - Fee Schedule, Adjustment Codes, Ledger Accounts: Financial configuration for pricing, payment adjustments, and chart of accounts.

- **Batch Processing**:
  - ERA Batch Processing: Automated import and posting of ERA files.
  - Clearinghouse Batches: Submission and tracking of claim batches to clearinghouses.
  - Claim Search: Automated claim status inquiry and response processing.
  - Eligibility: Real-time and batch eligibility verification for patients.
  - Insurance Coverage: Batch updates and verification of patient insurance coverage.
  - Provider Payment: Distribution and reconciliation of provider payments.
  - Referral: Referral authorization management and batch processing.

- **Patient Management**:
  - Demographics: Patient registration, demographic updates, and EHR sync.
  - Insurance: Patient insurance entry, verification, and coverage management.
  - Eligibility: Real-time and batch eligibility checks, coverage validation.
  - Ledger: Patient account management, transaction history, and AR tracking.
  - Statements: Patient statement generation, delivery, and payment tracking.
  - Hospice & Home Health: Management of hospice and home health patient records, care plans, and billing workflows.
  - ACO (Accountable Care Organization): Patient attribution, care coordination, and reporting for ACO contracts.
  - Admission/Discharge: Tracking of patient admissions, discharges, and transitions of care, including integration with clinical workflows.
  - Sliding Fee Schedule: Automated calculation and management of sliding fee schedules based on patient income and eligibility.
  - Patient Notes: Secure documentation and management of patient notes, clinical comments, and communication logs.
  - Bulk Payments: Processing and posting of bulk patient payments, reconciliation, and reporting for high-volume payment scenarios.

- **Reports**:
  - Patient Aging Report: Shows outstanding patient balances by aging period.
  - Patient Payments Report: Summarizes all payments received from patients.
  - Copay Report: Details copay amounts collected and outstanding.
  - Patient Adjustments Report: Lists adjustments made to patient accounts.
  - Demographics Report: Provides demographic statistics for the patient population.
  - Transaction Report: Tracks all financial transactions for patients.
  - Daily Collection Report: Summarizes daily collections from patient payments.

  - Plan Aging Report: Displays insurance plan balances by aging period.
  - AR Analysis Report: Analyzes accounts receivable trends and metrics.
  - CPT Analysis Report: Breaks down charges and payments by CPT code.
  - Claim Level Aging Report: Shows aging of claims at the claim level.
  - Procedure Level Aging Report: Details aging by procedure line item.
  - Aging By CPT Codes Report: Displays aging of balances by CPT code.
  - Aging By DOS Report: Shows aging of balances by date of service.

  - Daily Charges Report: Summarizes charges posted each day.
  - Charges Verification Report: Verifies accuracy and completeness of posted charges.
  - Practice Summary Report: Provides a summary of practice-wide financial metrics.
  - Charges Count By Financial Class Report: Counts charges by financial class.
  - User Activity Report: Tracks user actions and activities in the system.
  - FPAR Financial Report: Summarizes financials for FPAR reporting.

  - Check Summary Report: Summarizes insurance check payments received.
  - Insurance Payments Report: Details payments received from insurance payers.
  - Revenue By Provider Report: Breaks down revenue by individual provider.
  - Consolidated Billing Report: Provides a consolidated view of all billing activity.
  - CCM Consolidated Report: Summarizes Chronic Care Management payments and activity.
  - Total Adjustment Report: Lists all adjustments made to insurance payments.

  - Revenue By FC Report: Shows revenue by financial class.
  - Aging By FC Report: Displays aging of balances by financial class.
  - Net Collection By FC Report: Summarizes net collections by financial class.
  - Charges Count By FC Report: Counts charges by financial class.

  - Claim Summary Report: Provides a summary of claim submissions and statuses.

- **Shared**:
  - Common UI Components: Reusable form controls, modals, tables, and input masks.
  - Services: Centralized API communication, authentication, error handling, and notification services.
  - Utilities: Data formatting, export (Excel/PDF), and helper functions for business logic.

## 3. Technology Stack & Packages

### Core Frameworks
| Component      | Version   | Purpose                                  |
|---------------|-----------|------------------------------------------|
| Angular       | 6.1.10    | SPA framework
| TypeScript    | 2.7.2     | Type-safe development                    |
| Angular CLI   | 7.0.1     | Build toolchain                          |
| RxJS          | 6.3.3     | Reactive programming                     |
| Bootstrap     | 4.1.3     | Responsive UI                            |
| NgBootstrap   | 3.3.1     | Bootstrap components for Angular         |

### UI/UX Packages
- **@ng-bootstrap/ng-bootstrap**: Provides Bootstrap components natively for Angular applications.
- **@ng-select/ng-select**: Advanced dropdown/select UI component for Angular.
- **angular-font-awesome**: Integrates Font Awesome icons into Angular projects.
- **angular2-qrcode**: Generates QR codes for Angular applications.
- **bootstrap**: Core CSS framework for responsive and mobile-first UI design.
- **chart.js**: JavaScript library for creating interactive charts and graphs.
- **core-js**: Polyfills for ECMAScript features to ensure cross-browser compatibility.
- **font-awesome**: Icon library for scalable vector icons and social logos.
- **ngx-color-picker**: Provides a color picker UI component for Angular forms.
- **ngx-drag-drop**: Enables drag-and-drop functionality for Angular components.
- **ngx-mask**: Input masking for form fields (e.g., phone, SSN, dates).
- **ngx-perfect-scrollbar**: Customizable and enhanced scrollbars for Angular UI.
- **ngx-print**: Adds print functionality to Angular components and pages.
- **ngx-toastr**: Displays toast notifications for user feedback in Angular apps.
- **pusher-js**: Enables real-time communication and notifications via Pusher service.
- **rxjs**: Reactive programming library for managing asynchronous data streams.
- **secure-ls**: Provides secure local storage with encryption for sensitive data.
- **underscore**: Utility library for data manipulation and functional programming.
- **xlsx**: Library for reading, writing, and exporting Excel files in web apps.

### Build & Deployment
- Jenkins-based CI/CD pipeline
- 6 environments: production, preprod, staging, QA, mudev, local
- Node.js Angular CLI build, AOT, output hashing, S3/CDN, version bumping, GitHub integration

## 4. Security & Compliance
- Secure Local Storage: Sensitive data such as tokens and patient information is encrypted and stored using secure-ls, preventing unauthorized access.
- Pin Code Verification: Session-level security with pin code authentication and automatic timeout (30 minutes) to protect user sessions.
- Role-Based Access Control: Granular permissions and access levels for users, providers, and administrators, ensuring only authorized actions are permitted.
- Multi-Factor Authentication: Support for additional authentication factors to enhance login security.
- HIPAA Compliance: Comprehensive audit trail logging, data encryption at rest and in transit, access control matrices, and patient data privacy protection to meet healthcare regulatory requirements.
- Secure Communication: All data exchanges use secure protocols (HTTPS/TLS) to prevent interception and tampering.
- Document Security: Acuant document verification for identity and compliance, QR code generation for secure document linking and secure print functionality.
- Error & Activity Logging: Centralized error tracking and user activity logs for monitoring, compliance, and forensic analysis.
- Environment-Specific Security: Production and non-production environments are isolated, with environment-specific keys and credentials.
- Third-Party Integrations: All external integrations (payment gateways, EHR, Acuant) are vetted for security and compliance, with encrypted API communication and access controls.

## 5. Performance & Optimization
- Ahead-of-Time (AOT) Compilation: Angular builds use AOT to pre-compile templates and components, resulting in faster load times and improved runtime performance.
- Tree Shaking: Unused code is removed during the build process to minimize bundle size and optimize resource usage.
- Output Hashing: All static assets are hashed for cache busting, ensuring users always receive the latest updates and reducing browser caching issues.
- Lazy Loading: Route-based modules are loaded on demand, decreasing initial load time and improving scalability for large applications.
- CDN Asset Delivery: Static assets are distributed via Content Delivery Networks (CDNs) for faster global access and reduced server load.
- Production Build Optimizations: Minification, compression, and environment-specific configurations are applied for optimal performance in production.
- Session Management: Pin code security and session timeout controls help maintain performance and security for active users.
- Automated Version Checking: The application periodically checks for new versions and prompts users to refresh, ensuring they are always on the latest release.
- Batch Processing: Automated batch operations for claims, payments, and reports are optimized for high-volume throughput and minimal latency.
- Responsive UI: Bootstrap 4 and custom styles ensure fast, fluid, and mobile-friendly user experiences across devices.
- Continuous Performance Audits: Regular analysis of bundle size, load times, and resource usage to identify and address bottlenecks.

## 6. Integration & Real-time Features
- Payment gateway (Omni/Fattlabs): Credit/debit, ACH, terminal, refund, merchant management
- Real-time updates (Pusher)
- EHR integration: Patient sync, encounter billing, provider schedule, documentation
- Acuant document verification, banking/payment APIs

## 7. Risks & Modernization Roadmap
| Area           | Risk                 | Recommendation                   |
|----------------|----------------------|--------------------------------- |
| Angular 6      | Legacy               | Migrate to Latest Angular version|
| Dependencies   | Legacy               | Audit and upgrade                |
| Testing        | Low coverage         | Expand automated tests           |
| Performance    | Large bundles        | Optimize bundles                 |
| Compliance     | HIPAA                | HIPAA                            |

## 8. Strategic Roadmap
- **Immediate (0-6 months)**: Angular migration, security audit, performance optimization.
- **Medium (6-18 months)**: Micro-frontends, advanced analytics, API modernization, automated  testing

## 9. Conclusion
EMR-PMS is a robust, enterprise-grade Practice Management System tailored for healthcare billing, claims, and revenue cycle management. The platform features a modular architecture, comprehensive billing workflows, advanced payment processing, real-time communication, and extensive reporting capabilities. With strong security, compliance, and performance optimization measures, EMR-PMS supports high-volume operations and regulatory requirements. A clear modernization roadmap is in place to migrate to the latest technologies, ensuring long-term maintainability, and business continuity. Ongoing upgrades, proactive risk management, and developer-friendly practices position EMR-PMS for continued reliability and market leadership in healthcare technology.

---

*Document Version: 1.0 (July 2025)*
*TypeScript Files Analyzed: 920*
*Lines of Code: 164,481*
*Classification: Technical Client Document*
