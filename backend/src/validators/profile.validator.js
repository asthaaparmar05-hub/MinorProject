const { z } = require('zod');

// Empty strings from form fields become null.
const optText = (max) =>
  z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? null : v), z.string().trim().max(max).nullable().optional());
const optInt = (min, max) =>
  z.preprocess((v) => (v === '' || v === undefined ? null : v), z.coerce.number().int().min(min).max(max).nullable().optional());
const optUrl = z.preprocess(
  (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
  z.url({ protocol: /^https?$/, message: 'Enter a full URL starting with http:// or https://' }).max(300).optional(),
);

const projectItem = z.object({
  title: z.string().trim().min(1, 'Project title is required').max(120),
  description: z.string().trim().max(1000).optional().default(''),
  techStack: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  url: optUrl,
});

const certificationItem = z.object({
  name: z.string().trim().min(1, 'Certification name is required').max(150),
  issuer: z.string().trim().max(120).optional().default(''),
  year: optInt(1990, 2100),
  url: optUrl,
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  college: optText(150),
  degree: optText(100),
  branch: optText(100),
  semester: optInt(1, 12),
  graduationYear: optInt(2000, 2100),
  bio: optText(1000),
  interests: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
  projects: z.array(projectItem).max(20).optional(),
  certifications: z.array(certificationItem).max(30).optional(),
  preferredRoleIds: z.array(z.uuid()).max(5, 'Choose up to 5 preferred roles').optional(),
});

module.exports = { profileSchema };
