// /home/tis-211/Desktop/MyProjects/Next-Project/electronics/app/components/billing/StaffSelect.tsx

'use client';

import React from 'react';
import { User } from 'lucide-react';

interface StaffSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const StaffSelect: React.FC<StaffSelectProps> = ({ value, onChange }) => {
  const staffMembers = [
    'John Doe',
    'Jane Smith',
    'Mike Johnson',
    'Sarah Williams',
    'Robert Brown',
  ];

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Staff
      </label>
      <div className="relative">
        <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white appearance-none"
        >
          <option value="">Select Staff</option>
          {staffMembers.map((staff) => (
            <option key={staff} value={staff}>
              {staff}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default StaffSelect;