'use client';

import React, { useEffect, useState } from 'react';
import { User } from 'lucide-react';

interface Staff {
  id: string;
  fullName: string;
  designation: string;
}

interface StaffSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const StaffSelect: React.FC<StaffSelectProps> = ({ value, onChange }) => {
  const [staffMembers, setStaffMembers] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/v1/billing/staff-search');
        
        if (!response.ok) {
          throw new Error('Failed to fetch staff');
        }

        const result = await response.json();
        
        if (result.success) {
          setStaffMembers(result.data);
          setError(null);
        } else {
          setError('Failed to load staff members');
        }
      } catch (err) {
        console.error('Error fetching staff:', err);
        setError('Failed to load staff members');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStaff();
  }, []);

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
          disabled={isLoading || error !== null}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white appearance-none disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          <option value="">
            {isLoading ? 'Loading staff...' : error ? 'Error loading staff' : 'Select Staff'}
          </option>
          {staffMembers.map((staff) => (
            <option key={staff.id} value={staff.fullName}>
              {staff.fullName}
              {staff.designation && ` (${staff.designation})`}
            </option>
          ))}
        </select>
        {error && (
          <p className="text-sm text-red-500 mt-1">{error}</p>
        )}
      </div>
    </div>
  );
};

export default StaffSelect;