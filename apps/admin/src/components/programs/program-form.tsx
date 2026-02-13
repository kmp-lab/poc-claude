'use client';

import { useState, useEffect } from 'react';
import { Button, Input, Select } from '@beeoutbounder/ui';
import {
  BENEFITS_OPTIONS,
  SIDO_LIST,
  SIGUNGU_MAP,
  hasSigungu,
  type Sido,
} from '@beeoutbounder/shared';

interface ProgramFormData {
  name: string;
  host: string;
  organizer: string;
  activityStartDate: string;
  activityEndDate: string;
  regionSido: string;
  regionSigungu?: string;
  benefits?: string[];
}

interface ProgramFormProps {
  mode: 'create' | 'edit';
  defaultValues?: ProgramFormData;
  onSubmit: (data: ProgramFormData) => void;
  isPending?: boolean;
}

export function ProgramForm({ mode, defaultValues, onSubmit, isPending }: ProgramFormProps) {
  const [name, setName] = useState(defaultValues?.name ?? '');
  const [host, setHost] = useState(defaultValues?.host ?? '');
  const [organizer, setOrganizer] = useState(defaultValues?.organizer ?? '');
  const [activityStartDate, setActivityStartDate] = useState(
    defaultValues?.activityStartDate ?? '',
  );
  const [activityEndDate, setActivityEndDate] = useState(defaultValues?.activityEndDate ?? '');
  const [regionSido, setRegionSido] = useState(defaultValues?.regionSido ?? '');
  const [regionSigungu, setRegionSigungu] = useState(defaultValues?.regionSigungu ?? '');
  const [benefits, setBenefits] = useState<string[]>(defaultValues?.benefits ?? []);

  const sigunguList =
    regionSido && hasSigungu(regionSido as Sido) ? SIGUNGU_MAP[regionSido as Sido] : [];

  useEffect(() => {
    if (!hasSigungu(regionSido as Sido)) {
      setRegionSigungu('');
    }
  }, [regionSido]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      host,
      organizer,
      activityStartDate,
      activityEndDate,
      regionSido,
      regionSigungu: regionSigungu || undefined,
      benefits: benefits.length > 0 ? benefits : undefined,
    });
  };

  const toggleBenefit = (benefit: string) => {
    setBenefits((prev) =>
      prev.includes(benefit) ? prev.filter((b) => b !== benefit) : [...prev, benefit],
    );
  };

  const isValid = name && host && organizer && activityStartDate && activityEndDate && regionSido;

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <div>
        <label className="mb-1 block text-sm font-medium">
          프로그램명 <span className="text-red-500">*</span>
        </label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="프로그램명을 입력하세요"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">
          주최 <span className="text-red-500">*</span>
        </label>
        <Input
          value={host}
          onChange={(e) => setHost(e.target.value)}
          placeholder="주최를 입력하세요"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">
          주관 <span className="text-red-500">*</span>
        </label>
        <Input
          value={organizer}
          onChange={(e) => setOrganizer(e.target.value)}
          placeholder="주관을 입력하세요"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium">
            활동 시작일 <span className="text-red-500">*</span>
          </label>
          <Input
            type="date"
            value={activityStartDate}
            onChange={(e) => setActivityStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">
            활동 종료일 <span className="text-red-500">*</span>
          </label>
          <Input
            type="date"
            value={activityEndDate}
            onChange={(e) => setActivityEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium">
            시/도 <span className="text-red-500">*</span>
          </label>
          <Select value={regionSido} onChange={(e) => setRegionSido(e.target.value)}>
            <option value="">시/도 선택</option>
            {SIDO_LIST.map((sido) => (
              <option key={sido} value={sido}>
                {sido}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">시/군/구</label>
          <Select
            value={regionSigungu}
            onChange={(e) => setRegionSigungu(e.target.value)}
            disabled={sigunguList.length === 0}
          >
            <option value="">{sigunguList.length === 0 ? '해당 없음' : '시/군/구 선택'}</option>
            {sigunguList.map((sg) => (
              <option key={sg} value={sg}>
                {sg}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">혜택 정보</label>
        <div className="flex flex-wrap gap-2">
          {BENEFITS_OPTIONS.map((benefit) => (
            <label key={benefit} className="flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={benefits.includes(benefit)}
                onChange={() => toggleBenefit(benefit)}
                className="rounded border-gray-300"
              />
              <span className="text-sm">{benefit}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="pt-4">
        <Button type="submit" disabled={!isValid || isPending}>
          {isPending ? '처리 중...' : mode === 'create' ? '프로그램 등록' : '저장'}
        </Button>
      </div>
    </form>
  );
}
