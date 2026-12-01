import mido

print("Inports:")
print(mido.get_input_names())
print("Outports:")
print(mido.get_output_names())


with mido.open_output("BCF2000 1") as outport:
    with mido.open_input("BCF2000 0") as inport:
        for msg in inport:
            outport.send(msg)
            print(msg)