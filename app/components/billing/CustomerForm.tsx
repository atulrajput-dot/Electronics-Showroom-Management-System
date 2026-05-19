
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { User, Phone, Mail, MapPin, Search } from 'lucide-react';
import { Customer, CustomerDetails } from '@/app/types/billing';

interface CustomerFormProps {
  customerDetails: CustomerDetails;
  onUpdate: (field: keyof CustomerDetails, value: string) => void;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ customerDetails, onUpdate }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchCustomers = async () => {
      if (customerDetails.phone.length < 3) {
        setCustomers([]);
        setShowDropdown(false);
        setNotFound(false);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');
        setNotFound(false);

        const response = await fetch(`/api/v1/billing/customer-search?phone=${customerDetails.phone}`);

        if (!response.ok) throw new Error('Failed to fetch customers');

        const data = await response.json();
        setCustomers(data);
        setShowDropdown(true);

        if (data.length === 0) {
          setNotFound(true);
        }
      } catch (error) {
        console.error(error);
        setError('Something went wrong');
        setCustomers([]);
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(() => {
      fetchCustomers();
    }, 500);

    return () => clearTimeout(timeout);
  }, [customerDetails.phone]);

  const handleSelectCustomer = (customer: Customer) => {
    onUpdate('phone', customer.phone);
    onUpdate('name', customer.fullName);
    onUpdate('email', customer.email || '');
    onUpdate('address', customer.address || '');
    setShowDropdown(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <User className="h-5 w-5 text-blue-600" />
          Customer Details
        </h2>
        <p className="text-sm text-gray-500 mt-1">Search existing customer or add new</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Phone Search */}
        <div className="relative" ref={dropdownRef}>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={customerDetails.phone}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                onUpdate('phone', value);
              }}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white"
              placeholder="Enter mobile number"
            />
          </div>

          {loading && (
            <div className="absolute left-0 mt-2 bg-white border border-gray-200 shadow-lg rounded-lg px-4 py-3 w-full z-50">
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                Searching customers...
              </div>
            </div>
          )}

          {!loading && showDropdown && customers.length > 0 && (
            <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-xl mt-2 max-h-64 overflow-y-auto">
              {customers.map((customer) => (
                <button
                  key={customer.id}
                  type="button"
                  onClick={() => handleSelectCustomer(customer)}
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b last:border-b-0 transition-colors"
                >
                  <p className="font-semibold text-gray-800">{customer.fullName}</p>
                  <p className="text-sm text-gray-500">{customer.phone}</p>
                  {customer.email && (
                    <p className="text-xs text-gray-400 mt-1">{customer.email}</p>
                  )}
                </button>
              ))}
            </div>
          )}



          {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
        </div>

        {/* Customer Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Customer Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={customerDetails.name}
              onChange={(e) => onUpdate('name', e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white"
              placeholder="Enter customer name"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <input
              type="email"
              value={customerDetails.email}
              onChange={(e) => onUpdate('email', e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white"
              placeholder="Enter email address"
            />
          </div>
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <textarea
              rows={3}
              value={customerDetails.address}
              onChange={(e) => onUpdate('address', e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white resize-none"
              placeholder="Enter customer address"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerForm;