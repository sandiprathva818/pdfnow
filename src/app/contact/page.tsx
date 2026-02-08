'use client';

import React, { useState } from 'react';
import { Mail, MessageSquare, Send } from 'lucide-react';

const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-text-primary mb-4">Contact Us</h1>
        <p className="text-lg text-text-secondary">
          Have questions? We'd love to hear from you.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        <div className="space-y-8">
           <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
              <div className="flex items-center gap-4 mb-2">
                 <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                    <Mail size={20} />
                 </div>
                 <h3 className="font-bold text-lg">Email Us</h3>
              </div>
              <p className="text-gray-600 ml-14">support@pdfnow.com</p>
           </div>

           <div className="bg-green-50 p-6 rounded-xl border border-green-100">
              <div className="flex items-center gap-4 mb-2">
                 <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                    <MessageSquare size={20} />
                 </div>
                 <h3 className="font-bold text-lg">Live Chat</h3>
              </div>
              <p className="text-gray-600 ml-14">Available Mon-Fri, 9am-5pm EST</p>
           </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-strong border border-gray-100">
           {!submitted ? (
             <form onSubmit={handleSubmit} className="space-y-4">
               <div>
                 <label className="block text-sm font-medium mb-1 text-gray-700">Name</label>
                 <input type="text" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-primary-blue" placeholder="Your Name" required />
               </div>
               <div>
                 <label className="block text-sm font-medium mb-1 text-gray-700">Email</label>
                 <input type="email" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-primary-blue" placeholder="your@email.com" required />
               </div>
               <div>
                 <label className="block text-sm font-medium mb-1 text-gray-700">Message</label>
                 <textarea className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-primary-blue h-32" placeholder="How can we help?" required></textarea>
               </div>
               <button type="submit" className="w-full btn bg-primary-blue text-white hover:bg-blue-700 py-3 flex items-center justify-center gap-2">
                  <Send size={18} /> Send Message
               </button>
             </form>
           ) : (
             <div className="text-center py-12">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                   <Send className="text-green-600" size={32} />
                </div>
                <h3 className="text-2xl font-bold mb-2">Message Sent!</h3>
                <p className="text-gray-600">We'll get back to you as soon as possible.</p>
                <button onClick={() => setSubmitted(false)} className="mt-6 text-primary-blue hover:underline">Send another message</button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
