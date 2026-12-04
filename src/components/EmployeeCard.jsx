// components/EmployeeCard.jsx
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit3, Trash2, Mail, Phone, MapPin, Calendar, DollarSign, User } from 'lucide-react';
import React, { useRef } from 'react';

const EmployeeCard = ({ employee, onEdit, onDelete, getStatusColor, handleAvatarChange }) => {
  const fileInputRef = useRef();

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card key={employee.id} className="min-w-0 transition-colors hover:border-lp-border-strong">
      {/* Header row: avatar, name, status */}
      <CardHeader className="px-4 pt-4 pb-4">
        <div className="flex min-w-0 items-start gap-4">
          {/* Avatar with edit on hover */}
          <div className="relative group h-14 w-14 shrink-0">
            {employee.avatarUrl ? (
              <img
                src={employee.avatarUrl}
                alt={`${employee.first_name} ${employee.last_name}`}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-lp-primary-soft text-[15px] font-semibold text-lp-primary-ink">
                {employee.avatar}
              </div>
            )}

            <div
              onClick={triggerFileUpload}
              className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-[color:var(--lp-overlay)] opacity-0 transition-opacity group-hover:opacity-100"
            >
              <Edit3 className="z-10 h-4 w-4 text-[color:var(--lp-on-primary)]" />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleAvatarChange(e, employee.id)}
              className="hidden"
            />
          </div>

          <div className="min-w-0 flex-1">
            <CardTitle className="truncate text-[15px] leading-6 font-semibold text-lp-ink">
              {employee.first_name} {employee.last_name}
            </CardTitle>
            <p className="truncate text-[13px] leading-[18px] text-lp-ink-subtle">{employee.designation?.title}</p>
            <Badge className={`mt-2 h-6 rounded-full px-2.5 text-xs font-medium ${getStatusColor(employee.status)}`}>
              {employee.status}
            </Badge>
          </div>
        </div>
      </CardHeader>

      {/* Meta grid */}
      <CardContent className="px-4 pb-4">
        <div className="grid grid-cols-1 gap-x-4 gap-y-2.5 border-t border-lp-border pt-4 sm:grid-cols-2">
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <User className="h-4 w-4 shrink-0 text-lp-ink-subtle" />
            <span className="min-w-0 truncate text-lp-ink-muted">ID: {employee.id}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <Mail className="h-4 w-4 shrink-0 text-lp-ink-subtle" />
            <span className="min-w-0 truncate text-lp-ink-muted">{employee.email}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <Phone className="h-4 w-4 shrink-0 text-lp-ink-subtle" />
            <span className="min-w-0 truncate text-lp-ink-muted">{employee.phone_number}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <MapPin className="h-4 w-4 shrink-0 text-lp-ink-subtle" />
            <span className="min-w-0 truncate text-lp-ink-muted">{employee.department?.name}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <DollarSign className="h-4 w-4 shrink-0 text-lp-ink-subtle" />
            <span className="min-w-0 truncate text-lp-ink-muted">{employee.salary}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <Calendar className="h-4 w-4 shrink-0 text-lp-ink-subtle" />
            <span className="min-w-0 truncate text-lp-ink-muted">
              Joined: {new Date(employee.date_of_joining).toLocaleDateString()}
            </span>
          </div>
        </div>
      </CardContent>

      {/* Footer actions */}
      <div className="flex justify-end gap-1 border-t border-lp-border px-4 py-3">
        <Button variant="ghost" size="sm" className="text-lp-ink-muted hover:bg-lp-hover hover:text-lp-ink" onClick={() => onEdit(employee)}>
          <Edit3 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-lp-danger hover:bg-lp-danger-soft hover:text-lp-danger"
          onClick={() => onDelete(employee)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
};

export default EmployeeCard;