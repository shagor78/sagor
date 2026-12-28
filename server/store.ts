import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  AchievementItem,
  AnalyticsSummary,
  BlogPost,
  ContactMessage,
  EducationItem,
  ExperienceItem,
  MediaAsset,
  ProfileSettings,
  ProjectItem,
  PublicPortfolioData,
  SkillCategory,
  SkillItem,
  TrainingItem,
} from '../src/types/portfolio.ts';
import { estimateReadingTime, slugify } from '../src/lib/markdown.ts';

export interface AdminCredential {
  email: string;
  passwordHash: string;
  claimedAt: string;
}

export interface PortfolioDatabase {
  version: number;
  admin: AdminCredential | null;
  profile: ProfileSettings;
  experiences: ExperienceItem[];
  education: EducationItem[];
  training: TrainingItem[];
  skillCategories: SkillCategory[];
  skills: SkillItem[];
  achievements: AchievementItem[];
  projects: ProjectItem[];
  blogPosts: BlogPost[];
  messages: ContactMessage[];
  media: MediaAsset[];
  totalVisits: number;
}

const IS_VERCEL = Boolean(process.env.VERCEL);
const BUNDLED_DATA_DIR = path.resolve(process.cwd(), 'data');
const BUNDLED_DB_FILE = path.resolve(BUNDLED_DATA_DIR, 'portfolio-db.json');

const DATA_DIR = IS_VERCEL ? path.resolve('/tmp', 'portfolio-data') : BUNDLED_DATA_DIR;
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'portfolio-db.json');

function ensureDirs(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  } catch (err) {
    console.warn('Storage directory could not be created (read-only filesystem):', err);
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

export function createSeedDatabase(): PortfolioDatabase {
  const ts = nowIso();

  const skillCategories: SkillCategory[] = [
    {
      id: 'cat-systems',
      name: 'Systems Deployment',
      description: 'Enterprise operating system provisioning, endpoint management, and domain integration.',
      sortOrder: 1,
    },
    {
      id: 'cat-network',
      name: 'Hardware & Networking',
      description: 'Workstation diagnostics, routing, structured LAN/WAN setups, and IP surveillance integration.',
      sortOrder: 2,
    },
    {
      id: 'cat-support',
      name: 'Support & Infrastructure',
      description: 'Daily IT operations, asset governance, reporting workflows, and vendor coordination.',
      sortOrder: 3,
    },
  ];

  const skills: SkillItem[] = [
    {
      id: 'sk-autopilot',
      categoryId: 'cat-systems',
      name: 'Windows Autopilot',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-sccm',
      categoryId: 'cat-systems',
      name: 'SCCM Installation',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 2,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-ad',
      categoryId: 'cat-systems',
      name: 'Active Directory Administration',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 3,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-domain',
      categoryId: 'cat-systems',
      name: 'Domain Integration',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 4,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-hw-ts',
      categoryId: 'cat-network',
      name: 'Hardware Troubleshooting',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-router',
      categoryId: 'cat-network',
      name: 'Router Configuration',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 2,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-lanwan',
      categoryId: 'cat-network',
      name: 'LAN/WAN Setup',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 3,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-cctv',
      categoryId: 'cat-network',
      name: 'CCTV IP Integration',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 4,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-diag',
      categoryId: 'cat-support',
      name: 'Hardware Diagnostics',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-office',
      categoryId: 'cat-support',
      name: 'MS Office (Excel, Word)',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 2,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-vendor',
      categoryId: 'cat-support',
      name: 'Vendor Servicing Liaison',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 3,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sk-asset',
      categoryId: 'cat-support',
      name: 'IT Asset Control Forms',
      proficiencyLabel: '',
      proficiencyPercent: null,
      sortOrder: 4,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const experiences: ExperienceItem[] = [
    {
      id: 'exp-singer',
      role: 'IT Assistant',
      company: 'Singer Bangladesh Limited',
      companyNote: 'Subsidiary of Arçelik A.Ş.',
      period: 'October 2023 – Present',
      location: 'Gulshan-2, Dhaka',
      summary:
        'Delivering enterprise IT operational support, endpoint deployment, domain onboarding, and infrastructure troubleshooting across corporate facilities and 58 retail shops in the Central-A region.',
      responsibilities: [
        'Automated OS provisioning using SCCM and Windows Autopilot.',
        'Joined machines directly to the global Arçelik Domain.',
        'Troubleshot corporate workstation hardware and software.',
        'Maintained routers, switches, and client peripherals.',
        'Managed hardware servicing and warranty processes.',
        'Supported projection systems, biometric attendance devices, and CCTV systems.',
      ],
      isCurrent: true,
      sortOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'exp-discovery',
      role: 'Support Executive (IT)',
      company: 'Discovery Internet',
      companyNote: 'Internet Service Provider',
      period: 'March 2021 – June 2022',
      location: 'Narsingdi, Bangladesh',
      summary:
        'Supported fiber-to-the-home and wireless connectivity rollouts, IP surveillance deployments, client ERP systems, and attendance terminals.',
      responsibilities: [
        'Deployed and monitored FTTH and wireless networks.',
        'Installed and configured IP CCTV camera systems.',
        'Maintained client ERP modules.',
        'Provided technical support for biometric attendance terminals.',
      ],
      isCurrent: false,
      sortOrder: 2,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'exp-akij',
      role: 'Supervisor',
      company: 'Akij Food & Beverage Ltd.',
      companyNote: '',
      period: 'January 2020 – March 2021',
      location: 'Dhamrai, Dhaka',
      summary:
        'Coordinated operational equipment configurations, daily dispatch workflows, and structured Excel reporting for plant delivery operations.',
      responsibilities: [
        'Supervised digital weighing scale controller configurations.',
        'Managed daily delivery operations.',
        'Prepared ledger reports and product billing charts using MS Excel.',
      ],
      isCurrent: false,
      sortOrder: 3,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const education: EducationItem[] = [
    {
      id: 'edu-diploma',
      degree: 'Diploma in Engineering – Computer Engineering',
      institution: 'Kurigram Polytechnic Institute',
      location: 'Kurigram, Bangladesh',
      gradeLabel: 'CGPA',
      gradeValue: '3.18 / 4.00',
      passingYear: '2019',
      details: 'Focused on computer hardware fundamentals, operating systems, networking, and engineering fundamentals.',
      sortOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'edu-ssc',
      degree: 'Secondary School Certificate – Science',
      institution: 'Deutirhat High School',
      location: 'Kurigram, Bangladesh',
      gradeLabel: 'GPA',
      gradeValue: '4.81 / 5.00',
      passingYear: '2014',
      details: 'Completed secondary education in the Science group.',
      sortOrder: 2,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const training: TrainingItem[] = [
    {
      id: 'tr-networking',
      title: 'Industrial Training in Basic Networking',
      provider: 'Dot Internet (ISP Company)',
      location: 'Dhanmondi, Dhaka',
      duration: '3 Months',
      year: '2019',
      details: 'Hands-on exposure to ISP network fundamentals, router setup, cabling, and connectivity troubleshooting.',
      sortOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'tr-electrical',
      title: 'General Electrical Works',
      provider: 'Technical Training Center (TTC)',
      location: 'Kurigram',
      duration: '6 Months',
      year: '2017',
      details: 'Practical vocational grounding in electrical safety, wiring layouts, and hardware diagnostics.',
      sortOrder: 2,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const achievements: AchievementItem[] = [
    {
      id: 'ach-pioneers',
      title: 'Pioneers Award',
      subtitle: 'Shape the Future Digitalization',
      organization: 'Singer Bangladesh Limited',
      description:
        'Awarded by Singer Bangladesh Limited for active contributions to the successful countrywide implementation of the Singer Intune Autopilot Migration project across physical shop floors, area offices, service centers, and main warehouse locations.',
      dateLabel: '',
      certificateUrl: '',
      isFeatured: true,
      sortOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const projects: ProjectItem[] = [
    {
      id: 'proj-autopilot',
      title: 'Singer Intune Autopilot Migration',
      slug: 'singer-intune-autopilot-migration',
      category: 'Systems Deployment',
      shortDescription:
        'Countrywide Windows Autopilot rollout and Intune migration spanning retail shop floors, area offices, service centers, and the main warehouse.',
      overview:
        'Contributed to the countrywide implementation of the Singer Intune Autopilot Migration project under Singer Bangladesh Limited, modernizing corporate workstation provisioning across retail, office, service, and warehouse environments.',
      responsibilities: [
        'Supported workstation enrollment and provisioning workflows using Windows Autopilot.',
        'Coordinated on-site device readiness across physical shop floors, area offices, service centers, and main warehouse locations.',
        'Verified post-deployment corporate access and global Arçelik domain integration.',
        'Assisted staff with migration transitions and resolved workstation issues promptly.',
      ],
      challenges:
        'Coordinating consistent endpoint migration across distributed retail shop floors, service centers, and regional offices while minimizing operational disruption.',
      solutions:
        'Standardized device provisioning checklists, leveraged Autopilot automated setup profiles, and verified connectivity and user login readiness per site.',
      architectureNotes:
        'Zero-touch style provisioning flow pairing Windows Autopilot enrollment with Microsoft Intune policies and direct corporate domain readiness.',
      technologies: ['Windows Autopilot', 'Microsoft Intune', 'Active Directory', 'Windows OS'],
      tags: ['Autopilot', 'Intune', 'Enterprise Rollout', 'Domain Integration'],
      imageUrl: '/src/assets/images/project_autopilot_migration_1798097854673.jpg',
      galleryUrls: ['/src/assets/images/project_autopilot_migration_1798097854673.jpg'],
      visualVariant: 'autopilot',
      githubUrl: '',
      liveUrl: '',
      organizationContext: 'Singer Bangladesh Limited',
      isFeatured: true,
      viewCount: 0,
      sortOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'proj-sccm',
      title: 'Enterprise Windows Deployment Using SCCM',
      slug: 'enterprise-windows-deployment-sccm',
      category: 'Systems Deployment',
      shortDescription:
        'Automated operating system imaging, configuration, and direct Arçelik global domain joining for corporate workstations.',
      overview:
        'Executed standardized OS provisioning using Microsoft System Center Configuration Manager (SCCM) to prepare corporate laptops and desktops for production use across the Central-A region.',
      responsibilities: [
        'Executed automated OS provisioning tasks using SCCM.',
        'Joined newly imaged devices directly to the global Arçelik Domain.',
        'Validated driver stability, peripheral readiness, and baseline corporate software.',
        'Maintained hardware asset records using structured IT asset control forms.',
      ],
      challenges:
        'Ensuring uniform configuration baselines and clean domain onboarding across varied corporate workstation hardware.',
      solutions:
        'Relied on repeatable SCCM provisioning steps combined with post-image verification checklists before handing endpoints over to end users.',
      architectureNotes:
        'Standardized image deployment pipeline feeding into Active Directory domain join and baseline endpoint validation.',
      technologies: ['SCCM', 'Active Directory', 'Domain Integration', 'Windows OS'],
      tags: ['SCCM', 'OS Deployment', 'Active Directory', 'Workstations'],
      imageUrl: '/src/assets/images/project_sccm_deployment_1798097855611.jpg',
      galleryUrls: ['/src/assets/images/project_sccm_deployment_1798097855611.jpg'],
      visualVariant: 'sccm',
      githubUrl: '',
      liveUrl: '',
      organizationContext: 'Singer Bangladesh Limited',
      isFeatured: true,
      viewCount: 0,
      sortOrder: 2,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'proj-corp-network',
      title: 'Corporate Network & Hardware Support',
      slug: 'corporate-network-hardware-support',
      category: 'Hardware & Networking',
      shortDescription:
        'Ongoing IT operations, router/switch upkeep, peripheral maintenance, and vendor servicing coordination for 58 Central-A retail shops.',
      overview:
        'Delivered responsive day-to-day hardware, networking, and peripheral support keeping business operations running reliably across 58 retail shops in the Central-A region.',
      responsibilities: [
        'Troubleshot corporate workstation hardware and software faults.',
        'Maintained office and retail routers, switches, and client peripherals.',
        'Managed hardware servicing, warranty claims, and vendor servicing liaison.',
        'Supported conference projection systems and retail floor IT equipment.',
      ],
      challenges:
        'Supporting geographically distributed retail locations with diverse hardware faults and strict operational continuity needs.',
      solutions:
        'Combined structured hardware diagnostics, clear IT asset control forms, and timely vendor warranty escalation workflows.',
      architectureNotes:
        'Multi-site retail IT support workflow linking field troubleshooting, centralized asset documentation, and OEM warranty servicing.',
      technologies: ['Hardware Diagnostics', 'Router Configuration', 'LAN/WAN', 'IT Asset Control'],
      tags: ['Retail IT', 'Networking', 'Hardware Support', 'Warranty'],
      imageUrl: '',
      galleryUrls: [],
      visualVariant: 'network',
      githubUrl: '',
      liveUrl: '',
      organizationContext: 'Singer Bangladesh Limited',
      isFeatured: false,
      viewCount: 0,
      sortOrder: 3,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'proj-ftth',
      title: 'FTTH & Wireless Network Deployment',
      slug: 'ftth-wireless-network-deployment',
      category: 'Hardware & Networking',
      shortDescription:
        'Field deployment and monitoring of fiber-to-the-home (FTTH) links and wireless access networks for ISP subscribers.',
      overview:
        'Deployed, configured, and monitored FTTH and wireless network links while serving as Support Executive (IT) at Discovery Internet.',
      responsibilities: [
        'Deployed and monitored FTTH and wireless network connections.',
        'Configured customer routers and resolved last-mile LAN/WAN faults.',
        'Maintained client ERP modules supporting operational workflows.',
      ],
      challenges:
        'Diagnosing physical fiber/wireless link interruptions quickly across varied customer premises.',
      solutions:
        'Followed systematic layer-by-layer connectivity checks from upstream link verification to customer router configuration.',
      architectureNotes:
        'Last-mile ISP delivery combining optical fiber distribution, wireless backhaul links, and customer-premises routing equipment.',
      technologies: ['FTTH', 'Wireless Networks', 'Router Configuration', 'LAN/WAN'],
      tags: ['FTTH', 'ISP', 'Wireless', 'Networking'],
      imageUrl: '/src/assets/images/project_network_ftth_1798097855254.jpg',
      galleryUrls: ['/src/assets/images/project_network_ftth_1798097855254.jpg'],
      visualVariant: 'ftth',
      githubUrl: '',
      liveUrl: '',
      organizationContext: 'Discovery Internet (ISP)',
      isFeatured: true,
      viewCount: 0,
      sortOrder: 4,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'proj-cctv',
      title: 'IP CCTV Surveillance Integration',
      slug: 'ip-cctv-surveillance-integration',
      category: 'Security & Peripherals',
      shortDescription:
        'Installation, IP configuration, and operational maintenance of networked CCTV camera systems.',
      overview:
        'Installed, configured, and maintained IP-based CCTV surveillance systems across both ISP client deployments and corporate retail environments.',
      responsibilities: [
        'Installed and configured IP CCTV camera systems.',
        'Verified network addressing and LAN connectivity for surveillance endpoints.',
        'Diagnosed camera offline incidents, power issues, and recording interruptions.',
      ],
      challenges:
        'Keeping continuous surveillance availability across distributed sites with shared network infrastructure.',
      solutions:
        'Applied structured IP allocation, clean cabling practices, and periodic connectivity verification.',
      architectureNotes:
        'IP surveillance cameras connected over structured LAN cabling to central monitoring and recording units.',
      technologies: ['IP CCTV', 'LAN Setup', 'Hardware Diagnostics'],
      tags: ['CCTV', 'IP Integration', 'Security', 'Hardware'],
      imageUrl: '/src/assets/images/project_cctv_security_1798097857522.jpg',
      galleryUrls: ['/src/assets/images/project_cctv_security_1798097857522.jpg'],
      visualVariant: 'cctv',
      githubUrl: '',
      liveUrl: '',
      organizationContext: 'Discovery Internet & Singer Bangladesh Limited',
      isFeatured: false,
      viewCount: 0,
      sortOrder: 5,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'proj-biometric',
      title: 'Biometric Attendance System Support',
      slug: 'biometric-attendance-system-support',
      category: 'Security & Peripherals',
      shortDescription:
        'Technical installation, network synchronization, and troubleshooting for workplace biometric attendance terminals.',
      overview:
        'Provided installation assistance, network verification, and ongoing technical troubleshooting for biometric attendance terminals across client offices and corporate locations.',
      responsibilities: [
        'Provided technical support for biometric attendance terminals.',
        'Verified terminal LAN connectivity and communication readiness.',
        'Troubleshot hardware malfunctions and user synchronization issues.',
      ],
      challenges:
        'Preventing missed attendance syncs caused by local network changes or terminal hardware faults.',
      solutions:
        'Performed proactive connectivity checks, documented terminal configurations, and coordinated rapid replacement or repair when required.',
      architectureNotes:
        'Networked attendance terminals communicating over corporate/client LAN segments for reliable timekeeping operations.',
      technologies: ['Biometric Terminals', 'LAN/WAN', 'Hardware Troubleshooting'],
      tags: ['Biometric', 'Attendance', 'Peripherals', 'Support'],
      imageUrl: '',
      galleryUrls: [],
      visualVariant: 'biometric',
      githubUrl: '',
      liveUrl: '',
      organizationContext: 'Discovery Internet & Singer Bangladesh Limited',
      isFeatured: false,
      viewCount: 0,
      sortOrder: 6,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const blogContent1 = `Windows Autopilot simplifies how IT support teams prepare corporate laptops across distributed offices and retail locations. Instead of manually imaging every machine on a workbench, devices arrive ready to enroll with organizational policies.

## Pre-Deployment Checklist

Before shipping or handing over a workstation, verify three essential items:

1. Hardware hash imported and assigned to the right deployment profile.
2. Reliable Ethernet or Wi-Fi connectivity with no captive portal blocking enrollment.
3. User account licensed and mapped to the expected security group.

## Gathering the Hardware Hash

On a Windows workstation opened at the OOBE screen (press **Shift + F10** to open a prompt), you can capture the hardware hash with PowerShell:

\`\`\`powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
Install-Script -Name Get-WindowsAutopilotInfo -Force
Get-WindowsAutopilotInfo -OutputFile AutopilotHWID.csv
\`\`\`

> Tip: Label the exported CSV with the asset serial number and branch code so field handovers stay auditable using your IT asset control forms.

## Verifying Enrollment Readiness

Once the device completes OOBE, confirm domain trust status, baseline security tools, and peripheral drivers before releasing it to the staff member.`;

  const blogContent2 = `When imaging dozens of corporate workstations through System Center Configuration Manager (SCCM), most deployment delays trace back to network boot issues, missing storage drivers, or domain-join permissions.

## Common Troubleshooting Steps

- Verify PXE boot reachability and DHCP scope options on the local VLAN.
- Confirm the task sequence references an updated boot image with vendor NIC and NVMe drivers.
- Check system clock accuracy before attempting a domain join.

## Quick Diagnostics Command

Use the following command inside WinPE to verify active IP addressing and gateway reachability before inspecting task sequence logs:

\`\`\`powershell
ipconfig /all
ping -n 4 10.0.0.1
Get-Content X:\\Windows\\Temp\\SMSTSLog\\smsts.log -Tail 30
\`\`\`

Keeping a clean reference checklist per hardware model cuts rework dramatically during large branch refresh cycles.`;

  const blogContent3 = `Resolving LAN and FTTH connectivity incidents quickly depends on isolating each layer methodically rather than resetting routers immediately.

## Five-Step Isolation Workflow

1. **Physical layer**: Inspect patch cables, SFP/optical power indicators, and switch port link LEDs.
2. **IP assignment**: Confirm the workstation receives a valid lease from the expected subnet.
3. **Gateway reachability**: Ping the local router before testing external addresses.
4. **DNS resolution**: Distinguish routing outages from DNS lookup failures.
5. **Endpoint hardware**: Test with a known-good patch cable or USB Ethernet adapter.

## Helpful CLI Checks

\`\`\`bash
ipconfig /flushdns
nslookup example.com
tracert -d 8.8.8.8
\`\`\`

Documenting recurring faults with timestamps and affected port numbers also speeds up escalation when coordinating with upstream ISP teams or hardware warranty vendors.`;

  const blogPosts: BlogPost[] = [
    {
      id: 'post-autopilot-checklist',
      title: 'Practical Checklist for Windows Autopilot Rollouts Across Branch Sites',
      slug: 'windows-autopilot-rollout-checklist',
      excerpt:
        'Field-tested preparation steps, hardware hash collection commands, and handover checks for smooth multi-site workstation deployments.',
      content: blogContent1,
      category: 'Systems Deployment',
      tags: ['Autopilot', 'Intune', 'PowerShell', 'Windows'],
      coverImageUrl: '/src/assets/images/project_autopilot_migration_1798097854673.jpg',
      status: 'published',
      readingTimeMinutes: estimateReadingTime(blogContent1),
      viewCount: 0,
      publishedAt: ts,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'post-sccm-diagnostics',
      title: 'Diagnosing Common SCCM OS Deployment Failures Quickly',
      slug: 'diagnosing-sccm-os-deployment-failures',
      excerpt:
        'How to isolate PXE, NIC driver, clock skew, and domain-join failures cleanly when provisioning corporate workstations with SCCM.',
      content: blogContent2,
      category: 'Systems Deployment',
      tags: ['SCCM', 'WinPE', 'Active Directory', 'Troubleshooting'],
      coverImageUrl: '/src/assets/images/project_sccm_deployment_1798097855611.jpg',
      status: 'published',
      readingTimeMinutes: estimateReadingTime(blogContent2),
      viewCount: 0,
      publishedAt: ts,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'post-lan-ftth-triage',
      title: 'A Structured Five-Step Method for LAN and FTTH Troubleshooting',
      slug: 'five-step-lan-ftth-troubleshooting',
      excerpt:
        'From physical link checks and DHCP verification to DNS isolation — a practical guide for daily enterprise and ISP support.',
      content: blogContent3,
      category: 'Networking',
      tags: ['FTTH', 'LAN/WAN', 'DNS', 'Support'],
      coverImageUrl: '/src/assets/images/project_network_ftth_1798097855254.jpg',
      status: 'published',
      readingTimeMinutes: estimateReadingTime(blogContent3),
      viewCount: 0,
      publishedAt: ts,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  return {
    version: 1,
    admin: null,
    profile: {
      fullName: 'Sagor Chandra Roy',
      professionalTitle: 'IT Support Engineer | IT Infrastructure & Systems Support Specialist',
      typingRoles: [
        'IT Support Professional',
        'IT Infrastructure Specialist',
        'Systems Deployment Specialist',
        'Network Support Professional',
      ],
      heroIntro:
        'Dedicated IT Support Professional with 5.4+ years of hands-on experience in enterprise IT operations, workstation management, system deployment, networking, and technical troubleshooting.',
      aboutSummary:
        'I am an IT Support Professional currently serving as IT Assistant at Singer Bangladesh Limited (a subsidiary of Arçelik A.Ş.), based in Gulshan-2, Dhaka. Across 5.4+ years of progressive experience in enterprise retail IT, ISP networking, and manufacturing operations, I focus on reliable endpoint provisioning, proactive infrastructure maintenance, and fast technical problem resolution.',
      aboutHighlights: [
        '5.4+ years of IT and technical support experience across enterprise, ISP, and operations environments.',
        'Current IT Assistant role at Singer Bangladesh Limited (subsidiary of Arçelik A.Ş.).',
        'IT operational support across 58 retail shops in the Central-A region.',
        'Automated OS provisioning using Windows Autopilot and SCCM with direct global Arçelik Domain integration.',
        'Hands-on Active Directory administration, LAN/WAN networking, IP CCTV integration, and biometric terminal support.',
        'Recipient of the Pioneers Award – "Shape the Future Digitalization" for countrywide Autopilot migration contributions.',
      ],
      yearsExperience: '5.4+',
      retailShopsSupported: '58',
      email: 'sagorroy3188@gmail.com',
      phone: '+8801774258176',
      location: 'Gulshan-2, Dhaka, Bangladesh',
      photoUrl: '/assets/aistudio/sagor_portrait_transparent.png',
      linkedinUrl: '',
      githubUrl: '',
      githubUsername: '',
      websiteUrl: '',
      updatedAt: ts,
    },
    experiences,
    education,
    training,
    skillCategories,
    skills,
    achievements,
    projects,
    blogPosts,
    messages: [],
    media: [],
    totalVisits: 0,
  };
}

let cachedDb: PortfolioDatabase | null = null;

export function readDb(): PortfolioDatabase {
  if (cachedDb) return cachedDb;
  ensureDirs();

  const tryReadFile = (filePath: string): PortfolioDatabase | null => {
    try {
      if (!fs.existsSync(filePath)) return null;
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw) as PortfolioDatabase;
    } catch (err) {
      console.error(`Failed to read portfolio database at ${filePath}:`, err);
      return null;
    }
  };

  // Prefer writable DB_FILE first; on fresh serverless cold starts fall back to bundled seed file
  const existing = tryReadFile(DB_FILE);
  if (existing) {
    cachedDb = existing;
    return existing;
  }

  const bundled = DB_FILE !== BUNDLED_DB_FILE ? tryReadFile(BUNDLED_DB_FILE) : null;
  if (bundled) {
    writeDb(bundled);
    return bundled;
  }

  const seed = createSeedDatabase();
  writeDb(seed);
  return seed;
}

export function writeDb(db: PortfolioDatabase): void {
  cachedDb = db;
  try {
    ensureDirs();
    const tempFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.warn('Could not persist portfolio database to disk (using in-memory copy):', err);
  }
}

export function getPublicPortfolioData(db: PortfolioDatabase): PublicPortfolioData {
  return {
    profile: db.profile,
    experiences: [...db.experiences].sort((a, b) => a.sortOrder - b.sortOrder),
    education: [...db.education].sort((a, b) => a.sortOrder - b.sortOrder),
    training: [...db.training].sort((a, b) => a.sortOrder - b.sortOrder),
    skillCategories: [...db.skillCategories].sort((a, b) => a.sortOrder - b.sortOrder),
    skills: [...db.skills].sort((a, b) => a.sortOrder - b.sortOrder),
    achievements: [...db.achievements].sort((a, b) => a.sortOrder - b.sortOrder),
    projects: [...db.projects].sort((a, b) => a.sortOrder - b.sortOrder),
    blogPosts: db.blogPosts
      .filter((p) => p.status === 'published')
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    totalVisits: db.totalVisits,
  };
}

export function buildAnalyticsSummary(db: PortfolioDatabase): AnalyticsSummary {
  const publishedPosts = db.blogPosts.filter((p) => p.status === 'published').length;
  const draftPosts = db.blogPosts.filter((p) => p.status === 'draft').length;
  const unreadMessages = db.messages.filter((m) => !m.isRead).length;
  const sortedByViews = [...db.projects].sort((a, b) => b.viewCount - a.viewCount);
  const top = sortedByViews[0];

  return {
    totalVisits: db.totalVisits,
    totalProjects: db.projects.length,
    publishedPosts,
    draftPosts,
    unreadMessages,
    totalMessages: db.messages.length,
    mostViewedProject: top
      ? { id: top.id, title: top.title, viewCount: top.viewCount }
      : null,
    recentMessages: [...db.messages]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
  };
}

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function makeUniqueSlug(baseTitle: string, existingSlugs: Set<string>): string {
  const base = slugify(baseTitle);
  if (!existingSlugs.has(base)) return base;
  let n = 2;
  while (existingSlugs.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

export function detectImageExtension(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // GIF: 47 49 46 38
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  ) {
    return { ext: '.gif', mime: 'image/gif' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

export function resolveSafeUploadPath(filename: string): string | null {
  if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return null;
  }
  const safeBase = path.basename(filename);
  const resolved = path.resolve(UPLOADS_DIR, safeBase);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }
  return resolved;
}
