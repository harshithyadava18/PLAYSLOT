insert into public.locations(name,city,state,address) values
('PlayZone Banjara','Hyderabad','Telangana','Road No. 12, Banjara Hills'),
('PlayZone Gachibowli','Hyderabad','Telangana','Financial District'),
('PlayZone Jubilee','Hyderabad','Telangana','Jubilee Hills') on conflict(name) do nothing;
insert into public.sports(name,description) values
('Football','Outdoor football grounds'),('Cricket','Cricket pitches and nets'),('Tennis','Hard and clay tennis courts'),('Basketball','Indoor and outdoor courts') on conflict(name) do nothing;
insert into public.add_on_items(name,category,price,inventory_quantity) values
('Football','equipment',300,20),('Cricket Kit','equipment',500,12),('Tennis Racket','equipment',250,16),('Sports Drink','refreshment',80,100),('Energy Bar','refreshment',120,80);
