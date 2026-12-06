<script setup lang="ts">
import type { WeaponType } from '~/types/les'

/**
 * Иконка типа оружия. Рисунки лежат в `public/icons/weapontype/` (PNG с прозрачным
 * фоном) и нарисованы светлыми: они стоят на затемнённом градиенте карточки,
 * поэтому `drop-shadow` снаружи делает их читаемыми и на светлой теме.
 *
 * `size-5`, а не `size-4`: у этих эмблем много деталей, на 16 px они сливаются.
 */
defineProps<{ type: WeaponType }>()
</script>

<template>
  <img
    :src="`/icons/weapontype/${type}.png`"
    alt=""
    width="20"
    height="20"
    class="size-5 object-contain"
    aria-hidden="true"
  />
</template>
