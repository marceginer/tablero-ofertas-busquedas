alter table public.rubros
  add column icono text not null default 'paquete' check (icono ~ '^[a-z_]{2,30}$'),
  add column color text not null default 'gris' check (color in ('verde','azul','violeta','naranja','rosa','ambar','cian','rojo','lima','gris'));

update public.rubros set icono = v.icono, color = v.color
from (values
  ('Tiempo Libre', 'palmera', 'cian'),
  ('Automotores', 'auto', 'azul'),
  ('Seguros', 'escudo', 'violeta'),
  ('Gastronomía', 'cubiertos', 'naranja'),
  ('Espectáculos', 'entrada', 'rosa'),
  ('Mascotas', 'huella', 'ambar'),
  ('Cuidado de la Salud', 'salud', 'rojo'),
  ('Otros', 'paquete', 'gris')
) as v(nombre, icono, color)
where rubros.nombre = v.nombre;
