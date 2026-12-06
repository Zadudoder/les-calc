<script setup lang="ts">
/**
 * Маленький подписанный `<select>` для карточки участника: созвездие, уровень,
 * пробуждение. Нативный селект выбран сознательно: клавиатура, мобильные
 * «барабанчики» и скринридеры работают с ним без самодельных списков.
 *
 * `<label>` оборачивает селект, поэтому имя доступно и без `id`/`aria-labelledby`.
 */
defineProps<{
  label: string
  modelValue: number
  options: readonly { value: number; label: string }[]
  disabled?: boolean
}>()

const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

function onChange(event: Event): void {
  emit('update:modelValue', Number((event.target as HTMLSelectElement).value))
}
</script>

<template>
  <label class="relative inline-flex min-w-0">
    <span class="sr-only">{{ label }}</span>
    <select
      :value="modelValue"
      :disabled="disabled"
      :class="[
        'min-h-11 w-full rounded-field border border-border bg-surface px-2 text-caption tabular-nums text-text lg:min-h-9',
        disabled ? 'cursor-not-allowed opacity-50' : '',
      ]"
      @change="onChange"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
  </label>
</template>
