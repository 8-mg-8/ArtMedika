'use client';

import { useState } from 'react';
import { api, clearToken, lookups } from '@/lib/api';
import {
  Crud,
  ChildrenPanel,
  type ChildSection,
  type ColumnConfig,
  type CrudApi,
  type FieldConfig,
} from '@/components/Crud';
import styles from '../dashboard.module.css';

type Props = {
  onLogout: () => void;
};

type SectionDef = {
  key: string;
  label: string;
  make: () => CrudApi;
  columns: ColumnConfig[];
  fields: FieldConfig[];
  defaults?: Record<string, unknown>;
  searchPlaceholder?: string;
  children?: ChildSection[];
};

type NavGroup = {
  key: string;
  label: string;
  sections: SectionDef[];
};

const boolCol = (label: string, key: string): ColumnConfig => ({
  key,
  label,
  render: (row) => (row[key] ? 'Да' : 'Нет'),
});

const short = (key: string, max = 60): ColumnConfig['render'] => (row) => {
  const text = String(row[key] ?? '');
  return text.length > max ? `${text.slice(0, max)}…` : text;
};

const textCol = (key: string, label: string, max = 60): ColumnConfig => ({
  key,
  label,
  render: short(key, max),
});

// Фото: показываем миниатюру вместо пути к файлу
const photoCol = (key: string, label: string): ColumnConfig => ({
  key,
  label,
  render: (row) => {
    const path = row[key] ? String(row[key]) : '';
    if (!path) return '—';
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/${path}`}
        alt={String(row.photo_alt ?? '')}
        className={styles.thumb}
        loading="lazy"
      />
    );
  },
});

// ============================================================
// РАЗДЕЛЫ И ПОДРАЗДЕЛЫ УСЛУГ
// ============================================================

const serviceSectionsSection: SectionDef = {
  key: 'serviceSections',
  label: 'Разделы услуг',
  make: () => api.serviceSections,
  searchPlaceholder: 'Поиск по названию раздела...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Название' },
  ],
  fields: [
    { name: 'name', label: 'Название раздела', type: 'text', required: true, wide: true },
    { name: 'is_active', label: 'Активен', type: 'bool' },
  ],
  defaults: { is_active: true },
};

const serviceSubsectionsSection: SectionDef = {
  key: 'serviceSubsections',
  label: 'Подразделы услуг',
  make: () => api.serviceSubsections,
  searchPlaceholder: 'Поиск по названию подраздела...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'section_name', label: 'Раздел', render: (row) => String(row.section_name ?? '—') },
    { key: 'name', label: 'Название' },
    photoCol('photo_path', 'Фото'),
  ],
  fields: [
    {
      name: 'section_id',
      label: 'Раздел',
      type: 'select',
      required: true,
      optionsLoad: lookups.serviceSections,
    },
    { name: 'name', label: 'Название подраздела', type: 'text', required: true, wide: true },
    { name: 'photo_path', label: 'Фотография', type: 'file', folder: 'services' },
    { name: 'photo_alt', label: 'Alt фотографии', type: 'text', wide: true },
    { name: 'is_active', label: 'Активен', type: 'bool' },
  ],
  defaults: { is_active: true },
};

// ============================================================
// УСЛУГИ + вложенные таблицы
// ============================================================

const serviceChildren: ChildSection[] = [
  {
    key: 'problems',
    label: 'Проблемы позволяет решить',
    make: (id) => api.serviceProblems(id),
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'title', label: 'Название проблемы' },
    ],
    fields: [
      { name: 'title', label: 'Название проблемы', type: 'text', required: true, wide: true },
    ],
    defaults: {},
  },
  {
    key: 'types',
    label: 'Виды',
    make: (id) => api.serviceTypes(id),
    columns: [
      { key: 'id', label: 'ID' },
      textCol('description', 'Описание 1', 40),
      textCol('description_2', 'Описание 2', 40),
      photoCol('photo_before_1_path', 'До (1)'),
      photoCol('photo_after_1_path', 'После (1)'),
    ],
    fields: [
      { name: 'description', label: 'Описание 1', type: 'textarea', wide: true },
      { name: 'description_2', label: 'Описание 2', type: 'textarea', wide: true },
      { name: 'photo_before_1_path', label: 'Фото до (1)', type: 'file', folder: 'services' },
      { name: 'photo_after_1_path', label: 'Фото после (1)', type: 'file', folder: 'services' },
      { name: 'photo_before_2_path', label: 'Фото до (2)', type: 'file', folder: 'services' },
      { name: 'photo_after_2_path', label: 'Фото после (2)', type: 'file', folder: 'services' },
      ],
    defaults: {},
  },
  {
    key: 'results',
    label: 'Результаты процедуры',
    make: (id) => api.serviceResults(id),
    columns: [
      { key: 'id', label: 'ID' },
      photoCol('photo_before_path', 'Фото до'),
      photoCol('photo_after_path', 'Фото после'),
    ],
    fields: [
      { name: 'photo_before_path', label: 'Фото до', type: 'file', folder: 'services' },
      { name: 'photo_after_path', label: 'Фото после', type: 'file', folder: 'services' },
      { name: 'is_active', label: 'Активен', type: 'bool' },
      ],
    defaults: { is_active: true },
  },
  {
    key: 'specialists',
    label: 'Специалисты',
    make: (id) => api.serviceSpecialists(id),
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'specialist_name', label: 'Специалист' },
    ],
    fields: [
      {
        name: 'specialist_id',
        label: 'Специалист',
        type: 'select',
        required: true,
        optionsLoad: lookups.specialists,
      },
      ],
    defaults: {},
  },
];

const servicesSection: SectionDef = {
  key: 'services',
  label: 'Услуги',
  make: () => api.services,
  searchPlaceholder: 'Поиск по названию, описанию...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Название' },
    { key: 'slug', label: 'Slug' },
    { key: 'section_name', label: 'Раздел', render: (row) => String(row.section_name ?? '—') },
    {
      key: 'subsection_name',
      label: 'Подраздел',
      render: (row) => String(row.subsection_name ?? '—'),
    },
  ],
  fields: [
    {
      name: 'subsection_id',
      label: 'Подраздел',
      type: 'select',
      required: true,
      optionsLoad: lookups.serviceSubsections,
    },
    { name: 'name', label: 'Название', type: 'text', required: true, wide: true },
    { name: 'description', label: 'Описание процедуры', type: 'textarea', wide: true },
    { name: 'preparation', label: 'Подготовка к операции', type: 'textarea', wide: true },
    { name: 'is_active', label: 'Активна', type: 'bool' },
  ],
  defaults: { is_active: true },
  children: serviceChildren,
};

// ============================================================
// ПРОБЛЕМЫ, ВИДЫ И РЕЗУЛЬТАТЫ УСЛУГ
// ============================================================

const serviceProblemsSection: SectionDef = {
  key: 'serviceProblems',
  label: 'Проблемы услуг',
  make: () => api.serviceProblemsAdmin,
  searchPlaceholder: 'Поиск по услуге, названию...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'service_name', label: 'Услуга', render: (row) => String(row.service_name ?? '—') },
    textCol('title', 'Название проблемы', 80),
  ],
  fields: [
    {
      name: 'service_id',
      label: 'Услуга',
      type: 'select',
      required: true,
      optionsLoad: lookups.services,
    },
    { name: 'title', label: 'Название проблемы', type: 'text', required: true, wide: true },
    { name: 'is_active', label: 'Активна', type: 'bool' },
  ],
  defaults: { is_active: true },
};

const serviceTypesSection: SectionDef = {
  key: 'serviceTypes',
  label: 'Виды услуг',
  make: () => api.serviceTypesAdmin,
  searchPlaceholder: 'Поиск по услуге, описанию...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'service_name', label: 'Услуга', render: (row) => String(row.service_name ?? '—') },
    textCol('description', 'Описание 1', 40),
    textCol('description_2', 'Описание 2', 40),
    photoCol('photo_before_1_path', 'До 1'),
    photoCol('photo_after_1_path', 'После 1'),
  ],
  fields: [
    {
      name: 'service_id',
      label: 'Услуга',
      type: 'select',
      required: true,
      optionsLoad: lookups.services,
    },
    { name: 'description', label: 'Описание 1', type: 'textarea', wide: true },
    { name: 'description_2', label: 'Описание 2', type: 'textarea', wide: true },
    { name: 'photo_before_1_path', label: 'Фото до (1)', type: 'file', folder: 'services' },
    { name: 'photo_after_1_path', label: 'Фото после (1)', type: 'file', folder: 'services' },
    { name: 'photo_before_2_path', label: 'Фото до (2)', type: 'file', folder: 'services' },
    { name: 'photo_after_2_path', label: 'Фото после (2)', type: 'file', folder: 'services' },
    { name: 'is_active', label: 'Активен', type: 'bool' },
  ],
  defaults: { is_active: true },
};

const serviceResultsSection: SectionDef = {
  key: 'serviceResults',
  label: 'Результаты процедур',
  make: () => api.serviceResultsAdmin,
  searchPlaceholder: 'Поиск по услуге, фото...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'service_name', label: 'Услуга', render: (row) => String(row.service_name ?? '—') },
    photoCol('photo_before_path', 'Фото до'),
    photoCol('photo_after_path', 'Фото после'),
  ],
  fields: [
    {
      name: 'service_id',
      label: 'Услуга',
      type: 'select',
      required: true,
      optionsLoad: lookups.services,
    },
    { name: 'photo_before_path', label: 'Фото до', type: 'file', folder: 'services' },
    { name: 'photo_after_path', label: 'Фото после', type: 'file', folder: 'services' },
  ],
  defaults: {},
};

// ============================================================
// АКЦИИ
// ============================================================

const promotionsSection: SectionDef = {
  key: 'promotions',
  label: 'Акции',
  make: () => api.promotions,
  searchPlaceholder: 'Поиск по названию, описанию...',
  columns: [
    { key: 'id', label: 'ID' },
    textCol('title', 'Название', 50),
    { key: 'slug', label: 'Slug' },
    textCol('short_description', 'Краткое описание', 50),
    { key: 'promotion_date', label: 'Дата акции' },
    photoCol('photo_path', 'Фото'),
  ],
  fields: [
    { name: 'title', label: 'Название акции', type: 'text', required: true, wide: true },
    { name: 'short_description', label: 'Краткое описание', type: 'textarea', wide: true },
    { name: 'full_description', label: 'Полное описание', type: 'textarea', wide: true },
    { name: 'promotion_date', label: 'Дата акции', type: 'date' },
    { name: 'photo_path', label: 'Фото', type: 'file', folder: 'promotions' },
    { name: 'photo_alt', label: 'Alt фото', type: 'text' },
    { name: 'is_active', label: 'Активна', type: 'bool' },
  ],
  defaults: { is_active: true },
};

// ============================================================
// ПРОЕКТЫ + вложенные таблицы
// ============================================================

const projectChildren: ChildSection[] = [
  {
    key: 'details',
    label: 'Описание проекта',
    make: (id) => api.projectDetails(id),
    columns: [
      { key: 'id', label: 'ID' },
      textCol('context_description', 'Описание 1', 60),
      textCol('project_description', 'Описание 2', 60),
    ],
    fields: [
      { name: 'context_description', label: 'Описание 1', type: 'textarea', wide: true },
      { name: 'project_description', label: 'Описание 2', type: 'textarea', wide: true },
      { name: 'is_active', label: 'Активен', type: 'bool' },
    ],
    defaults: { is_active: true },
  },
  {
    key: 'partners',
    label: 'Партнёры',
    make: (id) => api.projectPartners(id),
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'title', label: 'Партнёр' },
      textCol('description', 'Описание', 50),
      boolCol('Активен', 'is_active'),
    ],
    fields: [
      { name: 'title', label: 'Название партнёра', type: 'text', required: true, wide: true },
      { name: 'description', label: 'Описание', type: 'textarea', wide: true },
      { name: 'is_active', label: 'Активен', type: 'bool' },
      ],
    defaults: { is_active: true },
  },
  {
    key: 'workFormats',
    label: 'Форматы работ',
    make: (id) => api.projectWorkFormats(id),
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'title', label: 'Название' },
      textCol('description', 'Описание', 50),
      photoCol('photo_path', 'Фото'),
    ],
    fields: [
      { name: 'title', label: 'Название формата', type: 'text', required: true, wide: true },
      { name: 'description', label: 'Описание', type: 'textarea', wide: true },
      { name: 'photo_path', label: 'Фотография', type: 'file', folder: 'projects' },
      { name: 'photo_alt', label: 'Alt фото', type: 'text' },
      { name: 'is_active', label: 'Активен', type: 'bool' },
      ],
    defaults: { is_active: true },
  },
  {
    key: 'photos',
    label: 'Фотографии',
    make: (id) => api.projectPhotos(id),
    columns: [
      { key: 'id', label: 'ID' },
      photoCol('photo_path', 'Фото'),
      textCol('caption', 'Подпись', 50),
    ],
    fields: [
      { name: 'photo_path', label: 'Фото', type: 'file', folder: 'projects', required: true },
      { name: 'photo_alt', label: 'Alt', type: 'text' },
      { name: 'caption', label: 'Подпись', type: 'text', wide: true },
      { name: 'is_active', label: 'Активен', type: 'bool' },
    ],
    defaults: { is_active: true },
  },
  {
    key: 'stages',
    label: 'Этапы',
    make: (id) => api.projectStages(id),
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'stage_number', label: '№' },
      textCol('title', 'Название', 60),
      boolCol('Активен', 'is_active'),
    ],
    fields: [
      { name: 'stage_number', label: 'Номер этапа', type: 'number', required: true },
      { name: 'title', label: 'Название этапа', type: 'text', required: true, wide: true },
      { name: 'is_active', label: 'Активен', type: 'bool' },
    ],
    defaults: { is_active: true },
  },
];

const projectsSection: SectionDef = {
  key: 'projects',
  label: 'Проекты',
  make: () => api.projects,
  searchPlaceholder: 'Поиск по названию, описанию, slug...',
  columns: [
    { key: 'id', label: 'ID' },
    textCol('title', 'Название', 50),
    { key: 'project_date', label: 'Дата' },
    { key: 'seasons_count', label: 'Сезонов' },
    { key: 'participants_count', label: 'Участников' },
    { key: 'experts_count', label: 'Экспертов' },
    { key: 'partners_count', label: 'Партнёров' },
    photoCol('photo_path', 'Фото'),
  ],
  fields: [
    { name: 'title', label: 'Название проекта', type: 'text', required: true, wide: true },
    { name: 'description', label: 'Краткое описание', type: 'textarea', wide: true },
    { name: 'project_date', label: 'Дата проекта', type: 'date' },
    { name: 'seasons_count', label: 'Сезонов проекта', type: 'number' },
    { name: 'participants_count', label: 'Участников', type: 'number' },
    { name: 'experts_count', label: 'Экспертов', type: 'number' },
    {
      name: 'partners_count',
      label: 'Партнёров',
      type: 'number',
      action: {
        label: 'Подсчитать партнёров',
        onClick: async ({ row, setValue }) => {
          const id = Number(row?.id);
          if (!id) throw new Error('Сначала сохраните проект');
          const count = await api.fillProjectPartnersCount(id);
          setValue('partners_count', count);
        },
      },
    },
    { name: 'photo_path', label: 'Фото', type: 'file', folder: 'projects' },
    { name: 'photo_alt', label: 'Alt фото', type: 'text' },
    { name: 'is_active', label: 'Активен', type: 'bool' },
  ],
  defaults: { seasons_count: 0, participants_count: 0, experts_count: 0, partners_count: 0, is_active: true },
  children: projectChildren,
};

function buildProjectAdminSection({
  key,
  label,
  make,
  childKey,
  searchPlaceholder,
}: {
  key: string;
  label: string;
  make: () => CrudApi;
  childKey: string;
  searchPlaceholder: string;
}): SectionDef {
  const child = projectChildren.find((section) => section.key === childKey);
  if (!child) throw new Error(`Не найден раздел проекта: ${childKey}`);

  return {
    key,
    label,
    make,
    searchPlaceholder,
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'project_name', label: 'Проект', render: (row) => String(row.project_name ?? '—') },
      ...child.columns.filter((column) => column.key !== 'id'),
    ],
    fields: [
      {
        name: 'project_id',
        label: 'Проект',
        type: 'select',
        required: true,
        optionsLoad: lookups.projects,
      },
      ...child.fields,
    ],
    defaults: child.defaults,
  };
}

const projectDetailsSection = buildProjectAdminSection({
  key: 'projectDetailsAdmin',
  label: 'Описание проекта',
  make: () => api.projectDetailsAdmin,
  childKey: 'details',
  searchPlaceholder: 'Поиск по проекту, описанию...',
});

const projectPartnersSection = buildProjectAdminSection({
  key: 'projectPartnersAdmin',
  label: 'Партнёры проектов',
  make: () => api.projectPartnersAdmin,
  childKey: 'partners',
  searchPlaceholder: 'Поиск по проекту, партнёру, описанию...',
});

const projectWorkFormatsSection = buildProjectAdminSection({
  key: 'projectWorkFormatsAdmin',
  label: 'Форматы работ проектов',
  make: () => api.projectWorkFormatsAdmin,
  childKey: 'workFormats',
  searchPlaceholder: 'Поиск по проекту, названию, описанию...',
});

const projectPhotosSection = buildProjectAdminSection({
  key: 'projectPhotosAdmin',
  label: 'Фотографии проектов',
  make: () => api.projectPhotosAdmin,
  childKey: 'photos',
  searchPlaceholder: 'Поиск по проекту, подписи...',
});

const projectStagesSection = buildProjectAdminSection({
  key: 'projectStagesAdmin',
  label: 'Этапы проектов',
  make: () => api.projectStagesAdmin,
  childKey: 'stages',
  searchPlaceholder: 'Поиск по проекту, номеру этапа, названию...',
});

// ============================================================
// НОВОСТИ
// ============================================================

const newsSection: SectionDef = {
  key: 'news',
  label: 'Новости',
  make: () => api.news,
  searchPlaceholder: 'Поиск по заголовку, тексту, slug...',
  columns: [
    { key: 'id', label: 'ID' },
    textCol('title', 'Заголовок', 50),
    { key: 'category', label: 'Категория' },
    { key: 'news_date', label: 'Дата' },
    photoCol('photo_path', 'Фото'),
    boolCol('Активна', 'is_active'),
  ],
  fields: [
    { name: 'title', label: 'Заголовок новости', type: 'text', required: true, wide: true },
    { name: 'full_text', label: 'Полное описание', type: 'textarea', wide: true },
    { name: 'category', label: 'Категория', type: 'text' },
    { name: 'photo_path', label: 'Фото', type: 'file', folder: 'news' },
    { name: 'photo_alt', label: 'Alt фото', type: 'text' },
    { name: 'news_date', label: 'Дата публикации', type: 'date' },
    { name: 'is_active', label: 'Активна', type: 'bool' },
  ],
  defaults: { is_active: true },
};

// ============================================================
// СПЕЦИАЛИСТЫ + вложенные таблицы
// ============================================================

const specialistChildren: ChildSection[] = [
  {
    key: 'services',
    label: 'Направления (услуги)',
    make: (id) => api.specialistServices(id),
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'service_name', label: 'Услуга' },
    ],
    fields: [
      {
        name: 'service_id',
        label: 'Услуга',
        type: 'select',
        required: true,
        optionsLoad: lookups.services,
      },
      { name: 'is_active', label: 'Активна', type: 'bool' },
    ],
    defaults: { is_active: true },
  },
  {
    key: 'education',
    label: 'Образование',
    make: (id) => api.specialistEducation(id),
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'education_level', label: 'Уровень' },
      textCol('organization', 'Организация', 50),
      { key: 'year_issued', label: 'Год' },
      { key: 'qualification', label: 'Квалификация' },
    ],
    fields: [
      { name: 'education_level', label: 'Уровень образования', type: 'text', required: true },
      { name: 'organization', label: 'Образовательная организация', type: 'text', required: true, wide: true },
      { name: 'year_issued', label: 'Год выдачи', type: 'number', required: true },
      { name: 'qualification', label: 'Квалификация', type: 'text', required: true },
      { name: 'document_number', label: 'Номер документа', type: 'text' },
      { name: 'is_active', label: 'Активна', type: 'bool' },
    ],
    defaults: { is_active: true },
  },
  {
    key: 'accreditations',
    label: 'Аккредитация',
    make: (id) => api.specialistAccreditations(id),
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'document_type', label: 'Тип документа' },
      { key: 'specialty', label: 'Специальность' },
      { key: 'issue_date', label: 'Выдан' },
      { key: 'expiry_date', label: 'Действует до' },
      textCol('note', 'Примечание', 40),
    ],
    fields: [
      { name: 'document_type', label: 'Тип документа', type: 'text', required: true },
      { name: 'specialty', label: 'Специальность', type: 'text', required: true, wide: true },
      { name: 'position_title', label: 'Должность', type: 'text', wide: true },
      { name: 'issue_date', label: 'Дата выдачи', type: 'date', required: true },
      { name: 'expiry_date', label: 'Срок действия', type: 'date', required: true },
      { name: 'note', label: 'Примечание', type: 'text', wide: true },
      { name: 'document_scan_path', label: 'Скан документа', type: 'file', folder: 'specialists' },
      { name: 'is_active', label: 'Активна', type: 'bool' },
    ],
    defaults: { is_active: true },
  },
];

const specialistsSection: SectionDef = {
  key: 'specialists',
  label: 'Специалисты',
  make: () => api.specialists,
  searchPlaceholder: 'Поиск по фамилии, имени, должности...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'last_name', label: 'Фамилия' },
    { key: 'first_name', label: 'Имя' },
    { key: 'position', label: 'Должность' },
    photoCol('photo_path', 'Фото врача'),
    { key: 'experience_since', label: 'Стаж с' },
    { key: 'operations_count', label: 'Операций' },
    { key: 'positive_reviews_percent', label: 'Полож. отзывы, %' },
    boolCol('Активен', 'is_active'),
  ],
  fields: [
    { name: 'last_name', label: 'Фамилия', type: 'text', required: true },
    { name: 'first_name', label: 'Имя', type: 'text', required: true },
    { name: 'middle_name', label: 'Отчество', type: 'text' },
    { name: 'position', label: 'Должность', type: 'text', required: true, wide: true },
    { name: 'short_description', label: 'Краткое описание', type: 'textarea', wide: true },
    { name: 'description', label: 'Основное описание', type: 'textarea', wide: true },
    { name: 'experience_since', label: 'Год начала стажа', type: 'year' },
    { name: 'operations_count', label: 'Количество операций', type: 'number' },
    { name: 'positive_reviews_percent', label: 'Положительные отзывы, %', type: 'number' },
    { name: 'photo_path', label: 'Фото врача', type: 'file', folder: 'specialists' },
    { name: 'photo_alt', label: 'Alt фото', type: 'text' },
    { name: 'is_active', label: 'Активен', type: 'bool' },
  ],
  defaults: { operations_count: 0, positive_reviews_percent: 0, is_active: true },
  children: specialistChildren,
};

// ============================================================
// ОБРАЗОВАНИЕ, УСЛУГИ И АККРЕДИТАЦИИ СПЕЦИАЛИСТОВ
// ============================================================

const specialistEducationSection: SectionDef = {
  key: 'specialistEducationAdmin',
  label: 'Образование специалистов',
  make: () => api.specialistEducationAdmin,
  searchPlaceholder: 'Поиск по специалисту, организации, квалификации...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'specialist_name', label: 'Специалист', render: (row) => String(row.specialist_name ?? '—') },
    { key: 'education_level', label: 'Уровень' },
    textCol('organization', 'Организация', 50),
    { key: 'year_issued', label: 'Год' },
    { key: 'qualification', label: 'Квалификация' },
  ],
  fields: [
    {
      name: 'specialist_id',
      label: 'Специалист',
      type: 'select',
      required: true,
      optionsLoad: lookups.specialists,
    },
    { name: 'education_level', label: 'Уровень образования', type: 'text', required: true },
    { name: 'organization', label: 'Образовательная организация', type: 'text', required: true, wide: true },
    { name: 'year_issued', label: 'Год выдачи', type: 'number', required: true },
    { name: 'qualification', label: 'Квалификация', type: 'text', required: true },
    { name: 'document_number', label: 'Номер документа', type: 'text' },
  ],
  defaults: {},
};

const specialistAccreditationsSection: SectionDef = {
  key: 'specialistAccreditationsAdmin',
  label: 'Аккредитации специалистов',
  make: () => api.specialistAccreditationsAdmin,
  searchPlaceholder: 'Поиск по специалисту, специальности, документу...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'specialist_name', label: 'Специалист', render: (row) => String(row.specialist_name ?? '—') },
    { key: 'document_type', label: 'Тип документа' },
    { key: 'specialty', label: 'Специальность' },
    { key: 'issue_date', label: 'Выдан' },
    { key: 'expiry_date', label: 'Действует до' },
    boolCol('Активна', 'is_active'),
  ],
  fields: [
    {
      name: 'specialist_id',
      label: 'Специалист',
      type: 'select',
      required: true,
      optionsLoad: lookups.specialists,
    },
    { name: 'document_type', label: 'Тип документа', type: 'text', required: true },
    { name: 'specialty', label: 'Специальность', type: 'text', required: true, wide: true },
    { name: 'position_title', label: 'Должность', type: 'text', wide: true },
    { name: 'issue_date', label: 'Дата выдачи', type: 'date', required: true },
    { name: 'expiry_date', label: 'Срок действия', type: 'date', required: true },
    { name: 'note', label: 'Примечание', type: 'text', wide: true },
    { name: 'document_scan_path', label: 'Скан документа', type: 'file', folder: 'specialists' },
    { name: 'is_active', label: 'Активна', type: 'bool' },
  ],
  defaults: { is_active: true },
};

const specialistServicesSection: SectionDef = {
  key: 'specialistServicesAdmin',
  label: 'Услуги специалистов',
  make: () => api.specialistServicesAdmin,
  searchPlaceholder: 'Поиск по специалисту, услуге...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'specialist_name', label: 'Специалист', render: (row) => String(row.specialist_name ?? '—') },
    { key: 'service_name', label: 'Услуга', render: (row) => String(row.service_name ?? '—') },
    boolCol('Активна', 'is_active'),
  ],
  fields: [
    {
      name: 'specialist_id',
      label: 'Специалист',
      type: 'select',
      required: true,
      optionsLoad: lookups.specialists,
    },
    {
      name: 'service_id',
      label: 'Услуга',
      type: 'select',
      required: true,
      optionsLoad: lookups.services,
    },
    { name: 'is_active', label: 'Активна', type: 'bool' },
  ],
  defaults: { is_active: true },
};

// ============================================================
// ЦЕНЫ НА УСЛУГИ (БЕЗ ИЗМЕНЕНИЙ)
// ============================================================

const priceGroupsSection: SectionDef = {
  key: 'priceGroups',
  label: 'Разделы',
  make: () => api.priceGroups,
  searchPlaceholder: 'Поиск по названию раздела...',
  columns: [
    { key: 'id', label: 'ID' },
    textCol('name', 'Наименование'),
    boolCol('Активен', 'is_active'),
  ],
  fields: [
    { name: 'name', label: 'Наименование', type: 'text', required: true },
    { name: 'is_active', label: 'Активен', type: 'bool' },
  ],
  defaults: { is_active: true },
};

const pricesSection: SectionDef = {
  key: 'prices',
  label: 'Разделы цен',
  make: () => api.priceLists,
  searchPlaceholder: 'Поиск по названию раздела...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'group_name', label: 'Раздел', render: (row) => String(row.group_name ?? '—') },
    textCol('section_name', 'Название раздела цен'),
    { key: 'min_price', label: 'Цена от, руб' },
    boolCol('Активен', 'is_active'),
  ],
  fields: [
    { name: 'group_id', label: 'Раздел', type: 'select', optionsLoad: lookups.priceGroups },
    { name: 'section_name', label: 'Название раздела цен', type: 'text', required: true },
    { name: 'min_price', label: 'Цена от, руб', type: 'number' },
    { name: 'is_active', label: 'Активен', type: 'bool' },
  ],
  defaults: { is_active: true },
};

const priceCategoryGroupsSection: SectionDef = {
  key: 'priceCategoryGroups',
  label: 'Категории прайс-листа',
  make: () => api.priceCategoryGroups,
  searchPlaceholder: 'Поиск по услуге, коду, разделу...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'section_name', label: 'Раздел цен', render: (row) => String(row.section_name ?? '—') },
    { key: 'service_code', label: 'Код мед. услуги' },
    { key: 'mics_code', label: 'Код МИС' },
    textCol('service_name', 'Наименование услуги', 50),
    { key: 'duration_min', label: 'Мин.' },
    boolCol('Активна', 'is_active'),
  ],
  fields: [
    { name: 'section_id', label: 'Раздел цен', type: 'select', required: true, optionsLoad: lookups.priceLists },
    { name: 'service_code', label: 'Код мед. услуги', type: 'text' },
    { name: 'mics_code', label: 'Код МИС', type: 'text' },
    { name: 'service_name', label: 'Наименование услуги', type: 'textarea', required: true, wide: true },
    { name: 'duration_min', label: 'Время, мин', type: 'number' },
    { name: 'is_active', label: 'Активна', type: 'bool' },
  ],
  defaults: { is_active: true },
};

const priceCategoriesSection: SectionDef = {
  key: 'priceCategories',
  label: 'Позиции прайс-листа',
  make: () => api.priceCategories,
  searchPlaceholder: 'Поиск по услуге, коду, разделу...',
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'section_name', label: 'Раздел цен', render: (row) => String(row.section_name ?? '—') },
    { key: 'service_code', label: 'Код мед. услуги' },
    { key: 'mics_code', label: 'Код МИС' },
    textCol('service_name', 'Наименование услуги', 50),
    { key: 'duration_min', label: 'Мин.' },
    { key: 'price_single', label: 'Единая, руб' },
    boolCol('Активна', 'is_active'),
  ],
  fields: [
    { name: 'section_id', label: 'Раздел цен', type: 'select', required: true, optionsLoad: lookups.priceLists },
    { name: 'service_code', label: 'Код мед. услуги', type: 'text' },
    { name: 'mics_code', label: 'Код МИС', type: 'text' },
    { name: 'service_name', label: 'Наименование услуги', type: 'textarea', required: true, wide: true },
    { name: 'duration_min', label: 'Время, мин', type: 'number' },
    { name: 'price_single', label: 'Единая цена, руб', type: 'number' },
    { name: 'is_active', label: 'Активна', type: 'bool' },
  ],
  defaults: { is_active: true },
};

// ============================================================

const NAV_GROUPS: NavGroup[] = [
  {
    key: 'services',
    label: 'Услуги',
    sections: [
      serviceSectionsSection,
      serviceSubsectionsSection,
      servicesSection,
      serviceProblemsSection,
      serviceTypesSection,
      serviceResultsSection,
    ],
  },
  {
    key: 'projects',
    label: 'Проекты',
    sections: [
      projectsSection,
      projectDetailsSection,
      projectPartnersSection,
      projectWorkFormatsSection,
      projectPhotosSection,
      projectStagesSection,
    ],
  },
  {
    key: 'specialists',
    label: 'Специалисты',
    sections: [
      specialistsSection,
      specialistEducationSection,
      specialistServicesSection,
      specialistAccreditationsSection,
    ],
  },
  {
    key: 'content',
    label: 'Новости и акции',
    sections: [promotionsSection, newsSection],
  },
  {
    key: 'prices',
    label: 'Цены',
    sections: [priceGroupsSection, pricesSection, priceCategoryGroupsSection, priceCategoriesSection],
  },
];

const SECTIONS: SectionDef[] = NAV_GROUPS.flatMap((group) => group.sections);

// ============================================================
// Страница админ-панели
// ============================================================

export default function DashboardPage({ onLogout }: Props) {
  const [tab, setTab] = useState(SECTIONS[0].key);
  const [openGroup, setOpenGroup] = useState<string | null>(() => {
    const group = NAV_GROUPS.find((item) =>
      item.sections.some((section) => section.key === SECTIONS[0].key),
    );
    return group?.key ?? null;
  });
  const current = SECTIONS.find((s) => s.key === tab) ?? SECTIONS[0];

  const handleLogout = () => {
    clearToken();
    onLogout();
  };

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <h1 className={styles.sidebarTitle}>Арт-Медика</h1>
        <p className={styles.muted}>Админ-панель</p>
        {NAV_GROUPS.map((group) => {
          if (group.sections.length === 1) {
            const section = group.sections[0];
            return (
              <button
                key={section.key}
                type="button"
                className={`${styles.navBtn} ${tab === section.key ? styles.navBtnActive : ''}`}
                onClick={() => setTab(section.key)}
              >
                {section.label}
              </button>
            );
          }

          const isOpen = openGroup === group.key;
          const isActive = group.sections.some((section) => section.key === tab);

          return (
            <div key={group.key} className={styles.navGroup}>
              <button
                type="button"
                className={`${styles.navGroupBtn} ${isActive ? styles.navGroupBtnActive : ''}`}
                onClick={() => setOpenGroup(isOpen ? null : group.key)}
                aria-expanded={isOpen}
              >
                <span>{group.label}</span>
                <span
                  className={`${styles.navChevron} ${isOpen ? styles.navChevronOpen : ''}`}
                  aria-hidden="true"
                >
                  ▾
                </span>
              </button>
              {isOpen ? (
                <div className={styles.navGroupItems}>
                  {group.sections.map((section) => (
                    <button
                      key={section.key}
                      type="button"
                      className={`${styles.navBtn} ${tab === section.key ? styles.navBtnActive : ''}`}
                      onClick={() => setTab(section.key)}
                    >
                      {section.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
        <button type="button" className={`${styles.navBtn} ${styles.navLogout}`} onClick={handleLogout}>
          Выйти
        </button>
      </aside>

      <main className={styles.content}>
        <Crud
          key={current.key}
          api={current.make()}
          title={current.label}
          columns={current.columns}
          fields={current.fields}
          defaults={current.defaults}
          searchPlaceholder={current.searchPlaceholder}
          details={
            current.children
              ? (parentId) => <ChildrenPanel sections={current.children!} parentId={parentId} />
              : undefined
          }
        />
      </main>
    </div>
  );
}
