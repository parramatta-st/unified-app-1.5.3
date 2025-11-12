import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req:NextApiRequest, res:NextApiResponse){
  res.json({
    campusName: process.env.NEXT_PUBLIC_CAMPUS_NAME || 'Success Tutoring',
    contactsCSV: process.env.NEXT_PUBLIC_CONTACTS_CSV_URL || '',
    curriculumCSV: process.env.NEXT_PUBLIC_CURRICULUM_CSV_URL || ''
  });
}
